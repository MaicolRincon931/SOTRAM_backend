const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const { Types } = require('mongoose');
const cloudinary = require('cloudinary').v2;
const { Writable } = require('node:stream');
const Noticia = require('../dist/models/Noticia').default;
const User = require('../dist/models/User').default;
const noticias = require('../dist/routes/noticiasRoutes').default;
const auth = require('../dist/routes/authRouter').default;

test('noticias públicas, autorización y limpieza del contenido', async () => {
  process.env.JWT_SECRET = 'clave-de-prueba-local';
  const originalFind = Noticia.find;
  const originalCreate = Noticia.create;
  const originalFindById = User.findById;
  const originalExists = Noticia.exists;
  const originalDestroy = cloudinary.uploader.destroy;
  const originalUploadStream = cloudinary.uploader.upload_stream;
  const userId = new Types.ObjectId();
  const queries = [];
  Noticia.find = query => {
    queries.push(query);
    return { sort: () => ({ skip: () => ({ limit: () => ({ select: () => ({ populate: async () => [] }) }) }) }) };
  };
  Noticia.create = async data => data;
  User.findById = () => ({ select: async () => ({ _id: userId }) });
  cloudinary.config({ cloud_name: 'demo' });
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
    cloudinary.uploader.upload_stream = (_options, callback) => {
      let bytes = 0;
      return new Writable({
        write(chunk, _encoding, done) { bytes += chunk.length; done(); },
        final(done) {
          callback(null, { secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/bus.jpg', public_id: 'sotram/noticias/bus', bytes });
          done();
        },
      });
    };
    const body = new FormData();
    body.append('imagenes', new Blob(['imagen pequeña'], { type: 'image/jpeg' }), 'bus.jpg');
    const uploaded = await fetch(`${base}/imagenes`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body });
    assert.equal(uploaded.status, 200);
    assert.deepEqual(await uploaded.json(), [{ url: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/bus.jpg' }]);
    const response = await fetch(base, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ titulo: 'Prueba', resumen: 'Resumen', contenido: '<p>Texto</p><script>alert(1)</script>', portada: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/portada.jpg', fotos: [], publicada: true }) });
    assert.equal(response.status, 201);
    const created = await response.json();
    assert.equal(created.contenido, '<p>Texto</p>');
    assert.equal(created.publicada, true);
    assert.ok(created.publicadaEn);
    const url = 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/prueba.jpg';
    const destroyCalls = [];
    Noticia.exists = async () => null;
    cloudinary.uploader.destroy = async publicId => { destroyCalls.push(publicId); return { result: 'ok' }; };
    const removeImage = () => fetch(`${base}/imagenes`, { method: 'DELETE', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ url }) });
    assert.equal((await removeImage()).status, 204);
    assert.deepEqual(destroyCalls, ['sotram/noticias/prueba']);
    Noticia.exists = async () => ({ _id: new Types.ObjectId() });
    assert.equal((await removeImage()).status, 409);
    assert.equal(destroyCalls.length, 1);
  } finally {
    server.close();
    Noticia.find = originalFind;
    Noticia.create = originalCreate;
    User.findById = originalFindById;
    Noticia.exists = originalExists;
    cloudinary.uploader.destroy = originalDestroy;
    cloudinary.uploader.upload_stream = originalUploadStream;
  }
});
