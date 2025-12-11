const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let server;
let token;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();

  // Start your server AFTER setting env
  server = require('../server');

  // Sign up a test user
  const res = await request('http://localhost:5000')
    .post('/api/auth/signup')
    .send({ username: 'tester', email: 'tester@example.com', password: 'pass123' });

  token = res.body.token;
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
  if (server && server.close) server.close();
});

test('GET /api/account/address initially returns null', async () => {
  const res = await request('http://localhost:5000')
    .get('/api/account/address')
    .set('Authorization', `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.deliveryAddress).toBeNull();
});

test('POST /api/account/address sets an address', async () => {
  const payload = {
    displayAddress: '123 Main St',
    extraNotes: 'Leave at door',
    lat: 43.65,
    lng: -79.38
  };

  const res = await request('http://localhost:5000')
    .post('/api/account/address')
    .set('Authorization', `Bearer ${token}`)
    .send(payload);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.deliveryAddress.displayAddress).toBe(payload.displayAddress);
  expect(res.body.deliveryAddress.extraNotes).toBe(payload.extraNotes);
});

test('GET /api/account/address now returns updated address', async () => {
  const res = await request('http://localhost:5000')
    .get('/api/account/address')
    .set('Authorization', `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.deliveryAddress.displayAddress).toBe('123 Main St');
});

test('POST /api/account/address without displayAddress fails', async () => {
  const res = await request('http://localhost:5000')
    .post('/api/account/address')
    .set('Authorization', `Bearer ${token}`)
    .send({ extraNotes: 'missing displayAddress' });

  expect(res.status).toBe(400);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toMatch(/displayAddress is required/i);
});
