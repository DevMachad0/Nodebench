import { MongoClient } from 'mongodb';
import { hashPassword, passwordProblem } from './security.js';

let clientPromise = null;
let client = null;

export class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function databaseConfigured() {
  return Boolean(process.env.DATA_BASE?.trim());
}

/** Conecta uma única vez (sob demanda) e devolve o banco da aplicação. */
export function getDb() {
  if (!databaseConfigured()) {
    return Promise.reject(new HttpError(503, 'Banco de dados não configurado. Defina DATA_BASE no .env.', 'DB_DISABLED'));
  }
  if (!clientPromise) {
    client = new MongoClient(process.env.DATA_BASE.trim(), { serverSelectionTimeoutMS: 10000 });
    clientPromise = client.connect()
      .then(async (connected) => {
        const db = connected.db(process.env.DB_NAME?.trim() || 'nodebench');
        await ensureIndexes(db);
        await ensureFirstAdmin(db);
        return db;
      })
      .catch((error) => {
        clientPromise = null;
        client = null;
        console.error(`Falha ao conectar no MongoDB: ${error.message}`);
        throw new HttpError(503, 'Não foi possível conectar ao banco de dados.', 'DB_UNAVAILABLE');
      });
  }
  return clientPromise;
}

export async function closeDb() {
  const current = client;
  clientPromise = null;
  client = null;
  if (current) await current.close();
}

async function ensureIndexes(db) {
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('users').createIndex({ role: 1, active: 1 }),
    db.collection('sessions').createIndex({ tokenHash: 1 }, { unique: true }),
    db.collection('sessions').createIndex({ userId: 1 }),
    db.collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection('projects').createIndex({ ownerId: 1, updatedAt: -1 }),
    db.collection('projects').createIndex({ updatedAt: -1 }),
    db.collection('contents').createIndex({ createdAt: -1 }),
    db.collection('contents').createIndex({ audience: 1, createdAt: -1 }),
    db.collection('contents').createIndex({ recipientIds: 1, createdAt: -1 }),
  ]);
}

/**
 * Cria o primeiro administrador a partir de ADMIN_EMAIL / ADMIN_PASSWORD quando ainda
 * não existe nenhum. Como qualquer usuário novo, ele precisa redefinir a senha no 1º acesso.
 */
async function ensureFirstAdmin(db) {
  const users = db.collection('users');
  if (await users.countDocuments({ role: 'admin' }, { limit: 1 })) return;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? '';
  if (!email || !password) {
    console.warn('Nenhum administrador cadastrado. Defina ADMIN_EMAIL e ADMIN_PASSWORD no .env para criar o primeiro.');
    return;
  }
  const problem = passwordProblem(password);
  if (problem) {
    console.warn(`ADMIN_PASSWORD inválida: ${problem}`);
    return;
  }
  const now = new Date();
  await users.updateOne(
    { email },
    {
      $setOnInsert: {
        name: process.env.ADMIN_NAME?.trim() || 'Administrador',
        email,
        createdAt: now,
      },
      $set: {
        role: 'admin',
        active: true,
        passwordHash: await hashPassword(password),
        mustChangePassword: true,
        updatedAt: now,
      },
    },
    { upsert: true },
  );
  console.log(`Administrador inicial criado: ${email} (troca de senha obrigatória no primeiro acesso).`);
}
