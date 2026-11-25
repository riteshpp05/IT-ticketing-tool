import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { requirePermission } from "../lib/roles";
import { prisma } from "../prisma";

export function dataRoutes(fastify: FastifyInstance) {
  // Get total count of all tickets
  fastify.get(
    "/api/v1/data/tickets/all",
    {
      preHandler: requirePermission(["issue::read"]),
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const result = await prisma.ticket.count({
        where: { hidden: false },
      });

      reply.send({ count: result });
    }
  );

  // Get total count of all completed tickets
  fastify.get(
    "/api/v1/data/tickets/completed",
    {
      preHandler: requirePermission(["issue::read"]),
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const result = await prisma.ticket.count({
        where: { isComplete: true, hidden: false },
      });

      reply.send({ count: result });
    }
  );

  // Get total count of all open tickets
  fastify.get(
    "/api/v1/data/tickets/open",
    {
      preHandler: requirePermission(["issue::read"]),
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const result = await prisma.ticket.count({
        where: { isComplete: false, hidden: false },
      });

      reply.send({ count: result });
    }
  );

  // Get total of all unsassigned tickets
  fastify.get(
    "/api/v1/data/tickets/unassigned",
    {
      preHandler: requirePermission(["issue::read"]),
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const result = await prisma.ticket.count({
        where: { userId: null, hidden: false, isComplete: false },
      });

      reply.send({ count: result });
    }
  );

  // Get combined dashboard metrics and recent tickets in a single fast call
  fastify.get(
    "/api/v1/data/dashboard",
    {
      preHandler: requirePermission(["issue::read"]),
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const [openCount, completedCount, unassignedCount, tickets] =
        await Promise.all([
          prisma.ticket.count({
            where: { isComplete: false, hidden: false },
          }),
          prisma.ticket.count({
            where: { isComplete: true, hidden: false },
          }),
          prisma.ticket.count({
            where: { userId: null, hidden: false, isComplete: false },
          }),
          prisma.ticket.findMany({
            where: { isComplete: false, hidden: false },
            take: 10,
            orderBy: [{ createdAt: "desc" }],
            select: {
              id: true,
              ticketCode: true,
              title: true,
              priority: true,
              isComplete: true,
              createdAt: true,
              assignedTo: {
                select: { id: true, name: true },
              },
            },
          }),
        ]);

      reply.send({
        openCount,
        completedCount,
        unassignedCount,
        tickets,
      });
    }
  );

  // Get all logs
  fastify.get(
    "/api/v1/data/logs",
    {
      preHandler: requirePermission(["admin::access"]),
    },
    async (_request: FastifyRequest, reply: FastifyReply) => {
      const logs = await import("fs/promises")
        .then((fs) => fs.readFile("logs.log", "utf-8"))
        .catch(() => "");
      reply.send({ logs });
    }
  );
}
