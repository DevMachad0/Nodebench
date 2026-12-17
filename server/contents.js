import busboy from 'busboy';
import { ObjectId } from 'mongodb';
import { open, mkdir, rm, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { resolve, sep, extname, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError } from './db.js';

const DEFAULT_ROOT = fileURLToPath(new URL('../attachments/', import.meta.url));
const TYPES = {
  '.pdf': 'application/pdf', '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.odt': 'application/vnd.oasis.opendocument.text', '.txt': 'text/plain; charset=utf-8',
  '.ppt': 'application/vnd.ms-powerpoint', '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.xls': 'application/vnd.ms-excel', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.m4v': 'video/mp4',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
};
export function contentDirectory(root, id) {
  if (!/^[a-f0-9]{24}$/i.test(String(id))) throw new HttpError(404, 'Conteúdo não encontrado.');
  const directory = resolve(root || DEFAULT_ROOT, String(id));
  if (!directory.startsWith(resolve(root || DEFAULT_ROOT) + sep)) throw new HttpError(400, 'Caminho inválido.');
  return directory;
}
function filenameFor(value) {
  const name = String(value).normalize('NFC').replace(/[\\/<>:"|?*\x00-\x1f\x7f]/g, '_').replace(/^\.+/, '').replace(/[ .]+$/, '');
  if (!name || name.length > 180 || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name))
    throw new HttpError(400, 'Nome de arquivo inválido ou muito longo.');
  if (!TYPES[extname(name).toLowerCase()]) throw new HttpError(415, 'Formato não suportado. Envie vídeos, PDF, documentos, planilhas, apresentações ou imagens.');
  return name;
}
async function receiveUpload(ctx, id) {
  const limit = 500 * 1024 * 1024;
  if (Number(ctx.request.headers['content-length']) > 1024 * 1024 * 1024)
    throw new HttpError(413, 'O envio deve ter no máximo 1 GB.');
  let parser;
  try { parser = busboy({ headers: ctx.request.headers, defParamCharset: 'utf8', limits: { files: 10, fields: 4, fieldSize: 20000, fileSize: limit, parts: 14 } }); }
  catch { throw new HttpError(415, 'Envie um formulário com os anexos.'); }
  const directory = contentDirectory(ctx.attachmentsRoot, id);
  const fields = Object.create(null), files = [], created = [], jobs = [];
  let failure, total = 0;
  const fail = error => { failure ||= error; };
  const cleanup = async () => { await Promise.all(created.map(path => rm(path, { force: true }))); };
  parser.on('field', (name, value, info) => {
    if (!['title', 'description', 'audience', 'recipientIds'].includes(name) || Object.hasOwn(fields, name) || info.valueTruncated)
      fail(new HttpError(400, 'Campos do conteúdo inválidos.'));
    else fields[name] = value;
  });
  parser.on('file', (field, stream, info) => {
    stream.on('error', fail);
    if (field !== 'files' || !info.filename) { stream.resume(); fail(new HttpError(400, 'Anexo inválido.')); return; }
    let name;
    try { name = filenameFor(info.filename); } catch (error) { stream.resume(); fail(error); return; }
    const job = (async () => {
      await mkdir(directory, { recursive: true });
      const stem = parse(name), originalName = name;
      let handle, path;
      for (let number = 1; !handle; number++) {
        name = number === 1 ? originalName : `${stem.name} (${number})${stem.ext}`;
        path = resolve(directory, name);
        try { handle = await open(path, 'wx'); }
        catch (error) { if (error.code !== 'EEXIST') throw error; }
      }
      created.push(path);
      let size = 0;
      stream.on('data', chunk => { size += chunk.length; });
      await pipeline(stream, handle.createWriteStream());
      if (stream.truncated) throw new HttpError(413, 'Cada arquivo deve ter no máximo 500 MB.');
      if (!size) throw new HttpError(400, 'Não é possível enviar um arquivo vazio.');
      files.push({ name, originalName, size, mimeType: TYPES[extname(name).toLowerCase()], url: `/attachments/${id}/${encodeURIComponent(name)}` });
    })().catch(error => { fail(error); stream.resume(); });
    jobs.push(job);
  });
  for (const event of ['filesLimit', 'fieldsLimit', 'partsLimit']) parser.on(event, () => fail(new HttpError(413, 'Envie até 10 arquivos por vez.')));
  const count = chunk => {
    total += chunk.length;
    if (total > 1024 * 1024 * 1024) parser.destroy(new HttpError(413, 'O envio deve ter no máximo 1 GB.'));
  };
  const aborted = () => parser.destroy(new HttpError(400, 'Envio interrompido.'));
  ctx.request.on('data', count);
  ctx.request.once('aborted', aborted);
  try {
    await new Promise((accept, reject) => {
      parser.once('close', accept); parser.once('error', reject);
      ctx.request.pipe(parser);
    });
  } catch (error) { fail(error instanceof HttpError ? error : new HttpError(400, 'Formulário de envio inválido.')); }
  finally {
    ctx.request.unpipe(parser); ctx.request.off('data', count); ctx.request.off('aborted', aborted);
    if (!ctx.request.complete && !ctx.request.destroyed) ctx.request.resume();
    await Promise.all(jobs);
  }
  if (failure) { await cleanup(); throw failure; }
  return { fields, files, cleanup };
}
function visibility(user) {
  return user.role === 'admin' ? {} : { $or: [{ audience: 'all' }, { recipientIds: user._id }] };
}
function publicContent(record) {
  return { id: String(record._id), title: record.title, description: record.description,
    audience: record.audience, recipientIds: record.recipientIds.map(String), attachments: record.attachments,
    createdAt: record.createdAt, updatedAt: record.updatedAt };
}
export function contentRoutes({ requireUser, sendJson, objectId, cleanText, pagination }) {
  async function load(ctx, id, user) {
    const record = await ctx.db.collection('contents').findOne({ _id: objectId(id), ...visibility(user) });
    if (!record) throw new HttpError(404, 'Conteúdo não encontrado.');
    return record;
  }
  async function recipients(ctx) {
    await requireUser(ctx, { admin: true });
    const users = await ctx.db.collection('users').find({ role: 'aluno', active: true }, { projection: { name: 1, email: 1 } }).sort({ name: 1 }).toArray();
    sendJson(ctx.response, 200, { items: users.map(u => ({ id: String(u._id), name: u.name, email: u.email })) });
  }
  async function list(ctx) {
    const { user } = await requireUser(ctx), { page, limit, skip } = pagination(ctx.query);
    const filter = visibility(user), search = ctx.query.get('search')?.trim().slice(0, 120);
    if (search) filter.title = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const collection = ctx.db.collection('contents');
    const [items, total] = await Promise.all([collection.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(), collection.countDocuments(filter)]);
    sendJson(ctx.response, 200, { items: items.map(publicContent), total, page, limit });
  }
  async function get(ctx, id) {
    const { user } = await requireUser(ctx);
    sendJson(ctx.response, 200, { content: publicContent(await load(ctx, id, user)) });
  }
  async function save(ctx, id) {
    const { user } = await requireUser(ctx, { admin: true });
    const current = id ? await load(ctx, id, user) : null;
    const recordId = current?._id ?? new ObjectId();
    const upload = await receiveUpload(ctx, String(recordId));
    try {
      const { fields, files } = upload;
      const title = cleanText(fields.title, 'o título', { max: 160 });
      if (typeof fields.description !== 'string' || !fields.description.trim() || fields.description.length > 5000)
        throw new HttpError(400, 'Informe uma descrição de até 5000 caracteres.');
      if (!['all', 'selected'].includes(fields.audience)) throw new HttpError(400, 'Escolha quem receberá o conteúdo.');
      let ids;
      try { ids = JSON.parse(fields.recipientIds || '[]'); } catch { throw new HttpError(400, 'Destinatários inválidos.'); }
      if (!Array.isArray(ids) || ids.length > 5000) throw new HttpError(400, 'Destinatários inválidos.');
      const recipientIds = fields.audience === 'all' ? [] : [...new Set(ids)].map(objectId);
      if (fields.audience === 'selected') {
        if (!recipientIds.length) throw new HttpError(400, 'Selecione pelo menos um aluno.');
        const found = await ctx.db.collection('users').countDocuments({ _id: { $in: recipientIds }, role: 'aluno', active: true });
        if (found !== recipientIds.length) throw new HttpError(400, 'Selecione apenas alunos ativos.');
      }
      const attachments = [...(current?.attachments ?? []), ...files];
      if (!attachments.length || attachments.length > 30) throw new HttpError(400, 'O conteúdo deve ter entre 1 e 30 anexos.');
      const now = new Date();
      const values = { title, description: fields.description.trim(), audience: fields.audience, recipientIds, attachments, updatedAt: now };
      if (current) {
        const result = await ctx.db.collection('contents').updateOne({ _id: recordId, updatedAt: current.updatedAt }, { $set: values });
        if (!result.matchedCount) throw new HttpError(409, 'Este conteúdo foi alterado. Recarregue a página antes de salvar.');
      } else await ctx.db.collection('contents').insertOne({ _id: recordId, ...values, createdAt: now, authorId: user._id });
      sendJson(ctx.response, current ? 200 : 201, { content: publicContent({ ...current, ...values, _id: recordId, createdAt: current?.createdAt ?? now }) });
    } catch (error) { await upload.cleanup(); throw error; }
  }
  async function remove(ctx, id) {
    const { user } = await requireUser(ctx, { admin: true });
    const record = await load(ctx, id, user);
    const directory = contentDirectory(ctx.attachmentsRoot, String(record._id));
    await ctx.db.collection('contents').deleteOne({ _id: record._id });
    await rm(directory, { recursive: true, force: true });
    sendJson(ctx.response, 200, { ok: true });
  }
  async function file(ctx, id, encodedName) {
    const { user } = await requireUser(ctx);
    const record = await load(ctx, id, user);
    let name;
    try { name = decodeURIComponent(encodedName); } catch { throw new HttpError(400, 'Nome de arquivo inválido.'); }
    const attachment = record.attachments.find(a => a.name === name);
    if (!attachment || /[\\/\0]/.test(name) || name.startsWith('.')) throw new HttpError(404, 'Anexo não encontrado.');
    const path = resolve(contentDirectory(ctx.attachmentsRoot, id), name);
    let info;
    try { info = await stat(path); } catch { throw new HttpError(404, 'Arquivo não encontrado.'); }
    let start = 0, end = info.size - 1, status = 200;
    const headers = { 'Content-Type': attachment.mimeType, 'Content-Length': info.size, 'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN',
      'Content-Disposition': `${ctx.query.get('download') === '1' ? 'attachment' : 'inline'}; filename*=UTF-8''${encodeURIComponent(attachment.originalName).replace(/['()*]/g, c => '%' + c.charCodeAt(0).toString(16))}` };
    if (ctx.request.headers.range) {
      const range = /^bytes=(\d*)-(\d*)$/.exec(ctx.request.headers.range);
      if (range && (range[1] || range[2])) {
        if (!range[1]) start = Math.max(0, info.size - Number(range[2]));
        else { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); }
      } else start = NaN;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start > end || start >= info.size) {
        ctx.response.writeHead(416, { 'Content-Range': `bytes */${info.size}`, 'Cache-Control': 'no-store' }); ctx.response.end(); return;
      }
      status = 206; headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`; headers['Content-Length'] = end - start + 1;
    }
    ctx.response.writeHead(status, headers);
    if (ctx.request.method === 'HEAD') ctx.response.end();
    else await pipeline(createReadStream(path, { start, end }), ctx.response);
  }
  return [
    ['GET', /^\/api\/contents\/recipients$/, recipients],
    ['GET', /^\/api\/contents$/, list], ['POST', /^\/api\/contents$/, save],
    ['GET', /^\/api\/contents\/([^/]+)$/, get], ['PUT', /^\/api\/contents\/([^/]+)$/, save],
    ['DELETE', /^\/api\/contents\/([^/]+)$/, remove],
    ['GET', /^\/attachments\/([a-f0-9]{24})\/([^/]+)$/i, file],
    ['HEAD', /^\/attachments\/([a-f0-9]{24})\/([^/]+)$/i, file],
  ];
}
