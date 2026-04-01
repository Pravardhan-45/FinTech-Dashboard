import { describe, expect, it, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/db';

beforeAll(async () => {
  // Clear the DB before tests
  await prisma.user.deleteMany({});
  await prisma.financialRecord.deleteMany({});
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('Authentication API', () => {
  let token: string;

  it('should register a new user as ADMIN', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'admin@zorvyn.com',
        password: 'password123',
        role: 'ADMIN',
      });
      
    expect(res.status).toBe(201);
    expect(res.body.user).toHaveProperty('id');
    expect(res.body.user.role).toBe('ADMIN');
  });

  it('should login and return a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@zorvyn.com',
        password: 'password123',
      });
      
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('should allow admin to create a financial record', async () => {
    const res = await request(app)
      .post('/api/records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        amount: 5000,
        type: 'INCOME',
        category: 'Salary',
        date: new Date().toISOString(),
        description: 'Monthly Salary'
      });
      
    expect(res.status).toBe(201);
    expect(res.body.record).toHaveProperty('id');
    expect(res.body.record.amount).toBe(5000);
  });
});
