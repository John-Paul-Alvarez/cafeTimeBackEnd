const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let app;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();
  await mongoose.connect(process.env.MONGO_URI);
  app = require('../server').app;
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test('POST /api/auth/signup returns token', async () => {
  const res = await request(app)
    .post('/api/auth/signup')
    .send({ username: 'u1', email: 'u1@example.com', password: 'pass123' });

  expect(res.status).toBe(201);
  expect(res.body).toHaveProperty('token');
});

test('POST /api/auth/login returns token', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'u1@example.com', password: 'pass123' });

  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('token');
});
