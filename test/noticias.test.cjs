const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const { Types } = require('mongoose');
const Noticia = require('../dist/models/Noticia').default;
const User = require('../dist/models/User').default;
const noticias = require('../dist/routes/noticiasRoutes').default;
const auth = require('../dist/routes/authRouter').default;

test('noticias públicas, autorización y limpieza del contenido', async () => {
  process.env.JWT_SECRET = 'clave-de-prueba-local';
  const originalFind = Noticia.find;
  const originalCreate = Noticia.create;
  const originalFindById = User.findById;
  const userId = new Types.ObjectId();
  const queries = [];
  Noticia.find = query => {
    queries.push(query);
    return { sort: () => ({ skip: () => ({ limit: () => ({ select: () => ({ populate: async () => [] }) }) }) }) };
  };
  Noticia.create = async data => data;
  User.findById = () => ({ select: async () => ({ _id: userId }) });
  const app = express();
  app.use(express.json());
  app.use('/api/noticias', noticias);
  app.use('/api/auth', auth);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/noticias`;
  try {
    const list = await fetch(base);
    assert.equal(list.status, 200);
    assert.deepEqual(await list.json(), []);
    assert.deepEqual(queries[0], { publicada: true });
    assert.equal((await fetch(`${base}/admin`)).status, 401);
    assert.equal((await fetch(base.replace('/noticias', '/auth/check'))).status, 401);
    assert.equal((await fetch(base.replace('/noticias', '/auth/create-account'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 401);
    assert.equal((await fetch(base, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 401);
    const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET);
    const response = await fetch(base, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ titulo: 'Prueba', resumen: 'Resumen', contenido: '<p>Texto</p><script>alert(1)</script>', portada: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/portada.jpg', fotos: [], publicada: true }) });
    assert.equal(response.status, 201);
    const created = await response.json();
    assert.equal(created.contenido, '<p>Texto</p>');
    assert.equal(created.publicada, true);
    assert.ok(created.publicadaEn);
  } finally {
    server.close();
    Noticia.find = originalFind;
    Noticia.create = originalCreate;
    User.findById = originalFindById;
  }
});
