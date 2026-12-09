import { describe, expect, test } from 'bun:test';
import { authDemoRoutes } from '../src/auth';

const products = [
  {
    id: 'p001',
    code: 'notebook',
    name: 'สมุด',
    satang: 29000,
    available: true
  },
  {
    id: 'p002',
    code: 'pen',
    name: 'ปากกา',
    satang: 12900,
    available: true
  }
];

function request(path: string, cookie?: string) {
  const headers = new Headers();

  if (cookie) {
    headers.set('Cookie', cookie);
  }

  return authDemoRoutes.handle(
    new Request('http://localhost' + path, { headers })
  );
}

describe('Week 7 Authentication Demo', () => {
  test('rejects a request without a session', async () => {
    const response = await request(
      '/api/v1/week7/demo/products'
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: 'UNAUTHENTICATED' }
    });
  });

  test('rejects an unknown session', async () => {
    const response = await request(
      '/api/v1/week7/demo/products',
      'demo_session=unknown-session'
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      error: { code: 'UNAUTHENTICATED' }
    });
  });

  test('allows buyer to access products but denies admin audit', async () => {
    const productsResponse = await request(
      '/api/v1/week7/demo/products',
      'demo_session=week7-test-buyer'
    );

    expect(productsResponse.status).toBe(200);
    expect(await productsResponse.json()).toEqual({
      data: products
    });

    const auditResponse = await request(
      '/api/v1/week7/demo/admin/audit',
      'demo_session=week7-test-buyer'
    );

    expect(auditResponse.status).toBe(403);
    expect(await auditResponse.json()).toEqual({
      error: { code: 'FORBIDDEN' }
    });
  });

  test('allows the seeded admin session to access admin audit', async () => {
    const response = await request(
      '/api/v1/week7/demo/admin/audit',
      'demo_session=week7-test-admin'
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { allowed: true }
    });
  });
});