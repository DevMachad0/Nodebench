import { ObjectId } from 'mongodb';
import { getDb, HttpError } from './db.js';
import { contentRoutes } from './contents.js';
import {
  ROLES, SESSION_COOKIE, createRateLimiter, sessionHours, hashPassword, hashToken, newSessionToken,
  parseCookies, passwordProblem, sessionCookie, temporaryPassword, verifyPassword,
} from './security.js';

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const loginLimiter = createRateLimiter();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---------------------------------------------------------------- utilitários HTTP

function sendJson(response, status, payload, headers = {}) {
  const body = payload === undefined ? '' : JSON.stringify(payload);
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  response.end(body);
}

async function readJson(request) {
  if (!/^application\/json\b/i.test(request.headers['content-type'] ?? '')) {
    throw new HttpError(415, 'Envie os dados como JSON.');
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'Conteúdo muito grande.');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    throw new HttpError(400, 'JSON inválido.');
  }
}

function objectId(value) {
  if (typeof value !== 'string' || !/^[a-f0-9]{24}$/i.test(value)) throw new HttpError(404, 'Registro não encontrado.');
  return new ObjectId(value);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function pagination(query) {
  const page = Math.max(1, Number.parseInt(query.get('page'), 10) || 1);
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.get('limit'), 10) || 20));
  return { page, limit, skip: (page - 1) * limit };
}

function cleanText(value, field, { min = 1, max = 120 } = {}) {
  if (typeof value !== 'string') throw new HttpError(400, `Informe ${field}.`);
  const text = value.trim().replace(/\s+/g, ' ');
  if (text.length < min) throw new HttpError(400, `Informe ${field}.`);
  if (text.length > max) throw new HttpError(400, `${field[0].toUpperCase() + field.slice(1)} deve ter no máximo ${max} caracteres.`);
  return text;
}

function cleanEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!EMAIL_PATTERN.test(email) || email.length > 160) throw new HttpError(400, 'Informe um e-mail válido.');
  return email;
}

function cleanRole(value) {
  if (!ROLES.includes(value)) throw new HttpError(400, 'Tipo de usuário inválido. Use "admin" ou "aluno".');
  return value;
}

function publicUser(user) {
  return {
    id: user._id.toHexString(),
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    mustChangePassword: Boolean(user.mustChangePassword),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLoginAt: user.lastLoginAt ?? null,
  };
}

// ---------------------------------------------------------------- sessão / autenticação

async function currentSession(request, db) {
  const token = parseCookies(request.headers.cookie)[SESSION_COOKIE];
  if (!token) return null;
  const session = await db.collection('sessions').findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  const user = await db.collection('users').findOne({ _id: session.userId });
  if (!user || !user.active) return null;
  return { session, user };
}

/** Exige login; usuários com senha provisória só acessam as rotas liberadas. */
async function requireUser(ctx, { allowPendingPassword = false, admin = false } = {}) {
  const auth = await currentSession(ctx.request, ctx.db);
  if (!auth) throw new HttpError(401, 'Faça login para continuar.', 'UNAUTHENTICATED');
  if (auth.user.mustChangePassword && !allowPendingPassword) {
    throw new HttpError(403, 'Redefina sua senha para continuar.', 'PASSWORD_CHANGE_REQUIRED');
  }
  if (admin && auth.user.role !== 'admin') throw new HttpError(403, 'Acesso restrito a administradores.', 'FORBIDDEN');
  return auth;
}

async function createSession(db, user) {
  const token = newSessionToken();
  const now = new Date();
  await db.collection('sessions').insertOne({
    tokenHash: hashToken(token),
    userId: user._id,
    createdAt: now,
    expiresAt: new Date(now.getTime() + sessionHours() * 3600 * 1000),
  });
  return token;
}

async function login(ctx) {
  const body = await readJson(ctx.request);
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const key = `${ctx.request.socket.remoteAddress}|${email}`;
  if (loginLimiter.blocked(key)) throw new HttpError(429, 'Muitas tentativas. Aguarde alguns minutos e tente novamente.');
  const user = email ? await ctx.db.collection('users').findOne({ email }) : null;
  const ok = user && await verifyPassword(body.password, user.passwordHash);
  if (!ok || !user.active) {
    loginLimiter.fail(key);
    throw new HttpError(401, ok ? 'Usuário desativado. Procure um administrador.' : 'E-mail ou senha incorretos.');
  }
  loginLimiter.reset(key);
  const now = new Date();
  await ctx.db.collection('users').updateOne({ _id: user._id }, { $set: { lastLoginAt: now } });
  const token = await createSession(ctx.db, user);
  sendJson(ctx.response, 200, { user: publicUser({ ...user, lastLoginAt: now }) }, {
    'Set-Cookie': sessionCookie(token, Math.round(sessionHours() * 3600)),
  });
}

async function logout(ctx) {
  const token = parseCookies(ctx.request.headers.cookie)[SESSION_COOKIE];
  if (token) await ctx.db.collection('sessions').deleteOne({ tokenHash: hashToken(token) });
  sendJson(ctx.response, 200, { ok: true }, { 'Set-Cookie': sessionCookie('', 0) });
}

async function me(ctx) {
  const { user } = await requireUser(ctx, { allowPendingPassword: true });
  sendJson(ctx.response, 200, { user: publicUser(user) });
}

async function changePassword(ctx) {
  const { user, session } = await requireUser(ctx, { allowPendingPassword: true });
  const body = await readJson(ctx.request);
  if (!await verifyPassword(body.currentPassword, user.passwordHash)) {
    throw new HttpError(400, 'A senha atual está incorreta.');
  }
  const problem = passwordProblem(body.newPassword);
  if (problem) throw new HttpError(400, problem);
  if (body.newPassword === body.currentPassword) throw new HttpError(400, 'A nova senha deve ser diferente da atual.');
  const now = new Date();
  await ctx.db.collection('users').updateOne(
    { _id: user._id },
    { $set: { passwordHash: await hashPassword(body.newPassword), mustChangePassword: false, passwordChangedAt: now, updatedAt: now } },
  );
  // Encerra as outras sessões abertas com a senha antiga.
  await ctx.db.collection('sessions').deleteMany({ userId: user._id, _id: { $ne: session._id } });
  sendJson(ctx.response, 200, { user: publicUser({ ...user, mustChangePassword: false, updatedAt: now }) });
}

// ---------------------------------------------------------------- usuários (admin)

async function listUsers(ctx) {
  await requireUser(ctx, { admin: true });
  const { page, limit, skip } = pagination(ctx.query);
  const filter = {};
  const search = ctx.query.get('search')?.trim();
  if (search) {
    const pattern = new RegExp(escapeRegex(search.slice(0, 80)), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }
  const role = ctx.query.get('role');
  if (role) filter.role = cleanRole(role);
  const status = ctx.query.get('status');
  if (status === 'active') filter.active = true;
  if (status === 'inactive') filter.active = false;
  if (status === 'pending') filter.mustChangePassword = true;

  const users = ctx.db.collection('users');
  const [items, total] = await Promise.all([
    users.find(filter).sort({ name: 1 }).skip(skip).limit(limit).toArray(),
    users.countDocuments(filter),
  ]);
  const counts = await ctx.db.collection('projects').aggregate([
    { $match: { ownerId: { $in: items.map((u) => u._id) } } },
    { $group: { _id: '$ownerId', total: { $sum: 1 } } },
  ]).toArray();
  const projectCount = new Map(counts.map((c) => [c._id.toHexString(), c.total]));
  sendJson(ctx.response, 200, {
    items: items.map((u) => ({ ...publicUser(u), projects: projectCount.get(u._id.toHexString()) ?? 0 })),
    total, page, limit,
  });
}

async function getUser(ctx, id) {
  await requireUser(ctx, { admin: true });
  const user = await ctx.db.collection('users').findOne({ _id: objectId(id) });
  if (!user) throw new HttpError(404, 'Usuário não encontrado.');
  const projects = await ctx.db.collection('projects').countDocuments({ ownerId: user._id });
  sendJson(ctx.response, 200, { user: { ...publicUser(user), projects } });
}

async function createUser(ctx) {
  await requireUser(ctx, { admin: true });
  const body = await readJson(ctx.request);
  const name = cleanText(body.name, 'o nome', { min: 2, max: 120 });
  const email = cleanEmail(body.email);
  const role = cleanRole(body.role ?? 'aluno');
  let password = body.password;
  if (password === undefined || password === null || password === '') password = temporaryPassword();
  const problem = passwordProblem(password);
  if (problem) throw new HttpError(400, problem);
  const now = new Date();
  const user = {
    name, email, role,
    active: true,
    passwordHash: await hashPassword(password),
    mustChangePassword: true, // todo usuário novo redefine a senha no primeiro acesso
    createdAt: now,
    updatedAt: now,
  };
  try {
    const result = await ctx.db.collection('users').insertOne(user);
    user._id = result.insertedId;
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'Já existe um usuário com este e-mail.');
    throw error;
  }
  sendJson(ctx.response, 201, { user: publicUser(user), temporaryPassword: password });
}

async function assertAnotherActiveAdmin(db, userId) {
  const others = await db.collection('users').countDocuments({ role: 'admin', active: true, _id: { $ne: userId } }, { limit: 1 });
  if (!others) throw new HttpError(400, 'O sistema precisa de pelo menos um administrador ativo.');
}

async function updateUser(ctx, id) {
  const { user: actor } = await requireUser(ctx, { admin: true });
  const _id = objectId(id);
  const users = ctx.db.collection('users');
  const target = await users.findOne({ _id });
  if (!target) throw new HttpError(404, 'Usuário não encontrado.');
  const body = await readJson(ctx.request);
  const changes = {};
  if (body.name !== undefined) changes.name = cleanText(body.name, 'o nome', { min: 2, max: 120 });
  if (body.email !== undefined) changes.email = cleanEmail(body.email);
  if (body.role !== undefined) changes.role = cleanRole(body.role);
  if (body.active !== undefined) {
    if (typeof body.active !== 'boolean') throw new HttpError(400, 'Status inválido.');
    changes.active = body.active;
  }
  const isSelf = actor._id.equals(_id);
  if (isSelf && (changes.active === false || (changes.role && changes.role !== 'admin'))) {
    throw new HttpError(400, 'Você não pode desativar nem remover o acesso de administrador da própria conta.');
  }
  if (target.role === 'admin' && target.active && (changes.active === false || (changes.role && changes.role !== 'admin'))) {
    await assertAnotherActiveAdmin(ctx.db, _id);
  }
  if (!Object.keys(changes).length) throw new HttpError(400, 'Nenhuma alteração informada.');
  changes.updatedAt = new Date();
  try {
    await users.updateOne({ _id }, { $set: changes });
  } catch (error) {
    if (error.code === 11000) throw new HttpError(409, 'Já existe um usuário com este e-mail.');
    throw error;
  }
  if (changes.active === false) await ctx.db.collection('sessions').deleteMany({ userId: _id });
  sendJson(ctx.response, 200, { user: publicUser({ ...target, ...changes }) });
}

/** Admin define uma nova senha provisória; o usuário precisa redefini-la no próximo acesso. */
async function resetUserPassword(ctx, id) {
  await requireUser(ctx, { admin: true });
  const _id = objectId(id);
  const body = await readJson(ctx.request);
  let password = body.password;
  if (password === undefined || password === null || password === '') password = temporaryPassword();
  const problem = passwordProblem(password);
  if (problem) throw new HttpError(400, problem);
  const now = new Date();
  const result = await ctx.db.collection('users').findOneAndUpdate(
    { _id },
    { $set: { passwordHash: await hashPassword(password), mustChangePassword: true, updatedAt: now } },
    { returnDocument: 'after' },
  );
  if (!result) throw new HttpError(404, 'Usuário não encontrado.');
  await ctx.db.collection('sessions').deleteMany({ userId: _id });
  sendJson(ctx.response, 200, { user: publicUser(result), temporaryPassword: password });
}

// ---------------------------------------------------------------- projetos

function cleanProject(body) {
  const name = cleanText(body.name ?? body.data?.name, 'o nome do projeto', { max: 120 });
  const data = body.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new HttpError(400, 'Dados do projeto inválidos.');
  if (!Array.isArray(data.nodes) || data.nodes.length > 150) throw new HttpError(400, 'O projeto deve ter no máximo 150 componentes.');
  if (!Array.isArray(data.wires) || data.wires.length > 3000) throw new HttpError(400, 'O projeto deve ter no máximo 3000 fios.');
  if (!data.nodes.every((n) => n && typeof n === 'object' && typeof n.id === 'string' && typeof n.key === 'string')) {
    throw new HttpError(400, 'Componentes do projeto inválidos.');
  }
  const description = body.description === undefined || body.description === ''
    ? '' : cleanText(body.description, 'a descrição', { max: 500 });
  return {
    name,
    description,
    data: { ...data, name },
    summary: { nodes: data.nodes.length, wires: data.wires.length },
  };
}

function projectSummary(project, owner) {
  return {
    id: project._id.toHexString(),
    name: project.name,
    description: project.description ?? '',
    nodes: project.summary?.nodes ?? 0,
    wires: project.summary?.wires ?? 0,
    owner: owner ? { id: owner._id.toHexString(), name: owner.name, email: owner.email } : null,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

async function loadProject(ctx, id, user) {
  const project = await ctx.db.collection('projects').findOne({ _id: objectId(id) });
  if (!project || (user.role !== 'admin' && !project.ownerId.equals(user._id))) {
    throw new HttpError(404, 'Projeto não encontrado.');
  }
  return project;
}

async function listProjects(ctx) {
  const { user } = await requireUser(ctx);
  const { page, limit, skip } = pagination(ctx.query);
  const filter = {};
  const isAdmin = user.role === 'admin';
  const ownerId = ctx.query.get('ownerId');
  if (!isAdmin || ctx.query.get('scope') !== 'all') filter.ownerId = user._id;
  if (isAdmin && ownerId) filter.ownerId = objectId(ownerId);
  const search = ctx.query.get('search')?.trim();
  if (search) filter.name = new RegExp(escapeRegex(search.slice(0, 80)), 'i');
  const sortField = { name: 'name', created: 'createdAt' }[ctx.query.get('sort')] ?? 'updatedAt';
  const projects = ctx.db.collection('projects');
  const [rows, total] = await Promise.all([
    projects.aggregate([
      { $match: filter },
      { $sort: { [sortField]: sortField === 'name' ? 1 : -1, _id: -1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { data: 0 } },
      { $lookup: { from: 'users', localField: 'ownerId', foreignField: '_id', as: 'owner' } },
      { $addFields: { owner: { $map: { input: '$owner', as: 'o', in: { _id: '$$o._id', name: '$$o.name', email: '$$o.email' } } } } },
    ]).toArray(),
    projects.countDocuments(filter),
  ]);
  sendJson(ctx.response, 200, { items: rows.map((p) => projectSummary(p, p.owner[0])), total, page, limit });
}

async function getProject(ctx, id) {
  const { user } = await requireUser(ctx);
  const project = await loadProject(ctx, id, user);
  const owner = await ctx.db.collection('users').findOne({ _id: project.ownerId }, { projection: { name: 1, email: 1 } });
  sendJson(ctx.response, 200, { project: { ...projectSummary(project, owner), data: project.data } });
}

async function createProject(ctx) {
  const { user } = await requireUser(ctx);
  const values = cleanProject(await readJson(ctx.request));
  const now = new Date();
  const project = { ...values, ownerId: user._id, createdAt: now, updatedAt: now };
  const result = await ctx.db.collection('projects').insertOne(project);
  project._id = result.insertedId;
  sendJson(ctx.response, 201, { project: projectSummary(project, user) });
}

async function updateProject(ctx, id) {
  const { user } = await requireUser(ctx);
  const current = await loadProject(ctx, id, user);
  const values = cleanProject(await readJson(ctx.request));
  const now = new Date();
  await ctx.db.collection('projects').updateOne({ _id: current._id }, { $set: { ...values, updatedAt: now } });
  const owner = await ctx.db.collection('users').findOne({ _id: current.ownerId }, { projection: { name: 1, email: 1 } });
  sendJson(ctx.response, 200, { project: projectSummary({ ...current, ...values, updatedAt: now }, owner) });
}

async function deleteProject(ctx, id) {
  const { user } = await requireUser(ctx);
  const project = await loadProject(ctx, id, user);
  await ctx.db.collection('projects').deleteOne({ _id: project._id });
  sendJson(ctx.response, 200, { ok: true });
}

// ---------------------------------------------------------------- painel de informações

async function stats(ctx) {
  const { user } = await requireUser(ctx);
  const projects = ctx.db.collection('projects');
  const mine = await projects.countDocuments({ ownerId: user._id });
  const result = { projects: { mine } };
  if (user.role === 'admin') {
    const [userGroups, totalProjects] = await Promise.all([
      ctx.db.collection('users').aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            admins: { $sum: { $cond: [{ $eq: ['$role', 'admin'] }, 1, 0] } },
            alunos: { $sum: { $cond: [{ $eq: ['$role', 'aluno'] }, 1, 0] } },
            inactive: { $sum: { $cond: ['$active', 0, 1] } },
            pendingPassword: { $sum: { $cond: ['$mustChangePassword', 1, 0] } },
          },
        },
      ]).toArray(),
      projects.countDocuments(),
    ]);
    const { _id, ...users } = userGroups[0] ?? { total: 0, admins: 0, alunos: 0, inactive: 0, pendingPassword: 0 };
    result.users = users;
    result.projects.total = totalProjects;
  }
  sendJson(ctx.response, 200, result);
}

// ---------------------------------------------------------------- roteador

const routes = [
  ...contentRoutes({ requireUser, sendJson, objectId, cleanText, pagination }),
  ['POST', /^\/api\/auth\/login$/, login],
  ['POST', /^\/api\/auth\/logout$/, logout],
  ['GET', /^\/api\/auth\/me$/, me],
  ['POST', /^\/api\/auth\/change-password$/, changePassword],
  ['GET', /^\/api\/users$/, listUsers],
  ['POST', /^\/api\/users$/, createUser],
  ['GET', /^\/api\/users\/([^/]+)$/, getUser],
  ['PATCH', /^\/api\/users\/([^/]+)$/, updateUser],
  ['POST', /^\/api\/users\/([^/]+)\/reset-password$/, resetUserPassword],
  ['GET', /^\/api\/projects$/, listProjects],
  ['POST', /^\/api\/projects$/, createProject],
  ['GET', /^\/api\/projects\/([^/]+)$/, getProject],
  ['PUT', /^\/api\/projects\/([^/]+)$/, updateProject],
  ['DELETE', /^\/api\/projects\/([^/]+)$/, deleteProject],
  ['GET', /^\/api\/stats$/, stats],
];

export async function handleApi(request, response, pathname, query, options = {}) {
  try {
    const matching = routes.filter(([, pattern]) => pattern.test(pathname));
    if (!matching.length) throw new HttpError(404, 'Rota não encontrada.');
    const route = matching.find(([method]) => method === request.method);
    if (!route) {
      response.setHeader('Allow', [...new Set(matching.map(([method]) => method))].join(', '));
      throw new HttpError(405, 'Método não permitido.');
    }
    const [, pattern, handler] = route;
    const db = options.db ?? await getDb();
    await handler({ request, response, query, db, attachmentsRoot: options.attachmentsRoot }, ...pathname.match(pattern).slice(1));
  } catch (error) {
    if (response.headersSent) return response.end();
    if (error instanceof HttpError) {
      sendJson(response, error.status, { error: error.message, code: error.code });
    } else {
      console.error(error);
      sendJson(response, 500, { error: 'Erro interno do servidor.' });
    }
  }
}
