import { Elysia } from 'elysia';

type DemoUser = {
  id: string;
  role: 'buyer' | 'admin';
};

const demoSessions = new Map<string, DemoUser>([
  ['week7-test-buyer', { id: 'buyer-01', role: 'buyer' }],
  ['week7-test-admin', { id: 'admin-01', role: 'admin' }],
]);

export const authDemoRoutes = new Elysia({
  name: 'week7-auth-demo',
})
  .derive(({ cookie: { demo_session } }) => {
    const sessionId = demo_session?.value;

    const currentUser =
      typeof sessionId === 'string'
        ? demoSessions.get(sessionId) ?? null
        : null;

    return { currentUser };
  })

  // Products: buyer และ admin เข้าถึงได้
  .get('/api/v1/week7/demo/products', ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, {
        error: { code: 'UNAUTHENTICATED' },
      });
    }

    return {
      data: [
        {
          id: 'p001',
          code: 'notebook',
          name: 'สมุด',
          satang: 29000,
          available: true,
        },
        {
          id: 'p002',
          code: 'pen',
          name: 'ปากกา',
          satang: 12900,
          available: true,
        },
      ],
    };
  })

  // Admin Audit: เฉพาะ admin เท่านั้น
  .get('/api/v1/week7/demo/admin/audit', ({ currentUser, status }) => {
    if (!currentUser) {
      return status(401, {
        error: { code: 'UNAUTHENTICATED' },
      });
    }

    if (currentUser.role !== 'admin') {
      return status(403, {
        error: { code: 'FORBIDDEN' },
      });
    }

    return {
      data: { allowed: true },
    };
  });
