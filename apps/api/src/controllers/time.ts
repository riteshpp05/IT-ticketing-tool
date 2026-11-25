import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { requirePermission } from "../lib/roles";
import { checkSession } from "../lib/session";
import { prisma } from "../prisma";

export function timeTrackingRoutes(fastify: FastifyInstance) {
  // Create a new entry
  fastify.post(
    "/api/v1/time/new",
    {
      preHandler: requirePermission(["time_entry::create"]),
    },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const session = await checkSession(request);
      if (!session) {
        return reply.code(401).send({ success: false, message: "Unauthorized" });
      }
      const { time, ticket, title, user }: any = request.body;

      await prisma.timeTracking.create({
        data: {
          time: Number(time),
          title,
          userId: user || session.id,
          ticketId: ticket,
        },
      });

      reply.send({
        success: true,
      });
    }
  );

  // Get all entries

  // Delete an entry
}
