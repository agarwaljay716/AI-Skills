// Original example for AI-Skills (api-development / backend-engineering skills).
// Pattern: Fastify schema-first route — JSON Schema compiles validation AND
// the response serializer at boot; auth runs in preHandler; ownership is
// checked in the handler (IDOR-safe). Requires: fastify.
import Fastify from 'fastify';

export async function buildApp(db, authenticate) {
  const app = Fastify({ logger: true });

  app.post(
    '/orders',
    {
      schema: {
        body: {
          type: 'object',
          required: ['sku', 'qty'],
          additionalProperties: false, // reject mass-assignment attempts
          properties: {
            sku: { type: 'string', minLength: 1 },
            qty: { type: 'integer', minimum: 1, maximum: 99 },
          },
        },
        response: {
          201: {
            type: 'object',
            properties: { id: { type: 'string' }, status: { type: 'string' } },
          },
        },
      },
      preHandler: [authenticate], // sets req.user; 401s when missing/invalid
    },
    async (req, reply) => {
      // eslint-disable-next-line no-unused-vars -- placeholder for your service
      const order = await db.createOrder({ userId: req.user.id, ...req.body });
      return reply.code(201).send(order);
    },
  );

  // Cursor pagination (stable under inserts) with a hard page-size cap.
  app.get('/orders', { preHandler: [authenticate] }, async (req) => {
    const limit = Math.min(Number(req.query.limit ?? 20) || 20, 100);
    const cursor = req.query.cursor ?? undefined;
    return db.listOrders({ userId: req.user.id, limit, cursor });
  });

  return app;
}
