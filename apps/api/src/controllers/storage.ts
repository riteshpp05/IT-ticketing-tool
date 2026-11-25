//@ts-nocheck
import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import fs from "fs";
import path from "path";
import multer from "fastify-multer";
import { requirePermission } from "../lib/roles";
import { checkSession } from "../lib/session";
import { prisma } from "../prisma";

const UPLOAD_DIR = path.resolve(process.cwd(), "uploads");
const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 25 * 1024 * 1024 },
});

export function objectStoreRoutes(fastify: FastifyInstance) {
  fastify.post(
    "/api/v1/storage/ticket/:id/upload/single",
    { preHandler: [requirePermission(["issue::update"]), upload.single("file")] },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const session = await checkSession(request);
      if (!session) {
        return reply.code(401).send({ success: false, message: "Unauthorized" });
      }
      if (!request.file) {
        return reply.code(400).send({ success: false, message: "No file uploaded" });
      }

      const uploadedFile = await prisma.ticketFile.create({
        data: {
          ticketId: request.params.id,
          filename: request.file.originalname,
          path: request.file.path,
          mime: request.file.mimetype,
          size: request.file.size,
          encoding: request.file.encoding,
          userId: request.body?.user || session.id,
        },
      });

      return reply.send({
        success: true,
        file: uploadedFile,
      });
    }
  );

  // Get all ticket attachments
  fastify.get(
    "/api/v1/ticket/:id/file/get",
    { preHandler: requirePermission(["issue::read"]) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const files = await prisma.ticketFile.findMany({
        where: { ticketId: request.params.id },
        orderBy: { createdAt: "desc" },
      });
      return reply.send({ success: true, files });
    }
  );

  // Delete an attachment
  fastify.delete(
    "/api/v1/ticket/:id/file/delete",
    { preHandler: requirePermission(["issue::update"]) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { id } = request.body || {};
      const record = await prisma.ticketFile.findUnique({ where: { id } });
      if (!record || record.ticketId !== request.params.id) {
        return reply.code(404).send({ success: false, message: "File not found" });
      }
      const resolvedPath = path.resolve(process.cwd(), record.path);
      if (resolvedPath.startsWith(UPLOAD_DIR) && fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }
      await prisma.ticketFile.delete({ where: { id } });
      return reply.send({ success: true });
    }
  );

  // Download an attachment
  fastify.post(
    "/api/v1/ticket/:id/file/download",
    { preHandler: requirePermission(["issue::read"]) },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const { filepath } = request.query || {};
      if (!filepath) {
        return reply.code(400).send({ success: false, message: "Missing filepath" });
      }
      const record = await prisma.ticketFile.findFirst({
        where: { ticketId: request.params.id, path: String(filepath) },
      });
      if (!record) {
        return reply.code(404).send({ success: false, message: "File not found" });
      }
      const resolvedPath = path.resolve(process.cwd(), record.path);
      if (!resolvedPath.startsWith(UPLOAD_DIR) || !fs.existsSync(resolvedPath)) {
        return reply.code(404).send({ success: false, message: "File not found on disk" });
      }
      reply.header("Content-Disposition", `attachment; filename="${path.basename(record.filename)}"`);
      return reply.send(fs.createReadStream(resolvedPath));
    }
  );
}
