const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo;
let server;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri();

  // Import after setting env so server connects to test DB
  server = require('../server');
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();

  // Close Express server if available
  if (server && server.close) {
    server.close();
  }
});

test('GET /api/health responds with OK', async () => {
  const res = await request('http://localhost:5000').get('/api/health');
  expect(res.status).toBe(200);
  expect(res.body.status).toBe('OK');
});



