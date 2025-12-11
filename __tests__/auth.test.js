const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let server;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  server = require('../server');
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
  if (server && server.close) server.close();
});

test('POST /api/auth/signup returns token', async () => {
  const res = await request('http://localhost:5000')
    .post('/api/auth/signup')
    .send({ username: 'u1', email: 'u1@example.com', password: 'pass123' });

  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('token');
});

test('POST /api/auth/login returns token', async () => {
  const res = await request('http://localhost:5000')
    .post('/api/auth/login')
    .send({ email: 'u1@example.com', password: 'pass123' });

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('token');
});
