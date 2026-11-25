import cors from "@fastify/cors";
import "dotenv/config";
import Fastify, { FastifyInstance } from "fastify";
import multer from "fastify-multer";
import fs from "fs";

import { track } from "./lib/hog";
import { getEmails } from "./lib/imap";
import { checkToken } from "./lib/jwt";
import { prisma } from "./prisma";
import { registerRoutes } from "./routes";

// Ensure the log file exists
const logFilePath = "./logs.log";

// Create a writable stream
const logStream = fs.createWriteStream(logFilePath, { flags: "a" });

// Initialize Fastify with logger
const server: FastifyInstance = Fastify({
  logger: {
    stream: logStream,
  },
  disableRequestLogging: true,
  trustProxy: true,
});

server.register(cors, {
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
});

server.register(multer.contentParser);

registerRoutes(server);

server.get("/", async function (_request, response) {
  return response.send({
    healthy: true,
    service: "ServiceHub API",
    version: "1.0.0",
  });
});

server.get("/health", async function (_request, response) {
  let dbStatus = "connected";
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch (_e) {
    dbStatus = "disconnected";
  }
  return response.send({
    status: "UP",
    database: dbStatus,
    version: "1.0.0",
    timestamp: new Date().toISOString(),
    service: "ServiceHub Enterprise API",
  });
});

const PUBLIC_ROUTES: Array<{ method?: string; path: string }> = [
  { path: "/" },
  { path: "/health" },
  { method: "POST", path: "/api/v1/auth/login" },
  { method: "POST", path: "/api/v1/auth/user/register/external" },
  { method: "POST", path: "/api/v1/auth/password-reset" },
  { method: "POST", path: "/api/v1/auth/password-reset/code" },
  { method: "POST", path: "/api/v1/auth/password-reset/password" },
  { method: "GET", path: "/api/v1/auth/check" },
  { method: "GET", path: "/api/v1/auth/oidc/callback" },
  { method: "GET", path: "/api/v1/auth/oauth/callback" },
  { method: "GET", path: "/api/v1/config/authentication/check" },
  { method: "POST", path: "/api/v1/ticket/public/create" },
];

// JWT authentication hook
server.addHook("preHandler", async function (request: any, reply: any) {
  try {
    const reqPath = (request.url || "").split("?")[0];
    const isPublic = PUBLIC_ROUTES.some(
      (r) => r.path === reqPath && (!r.method || r.method === request.method)
    );
    if (isPublic) {
      return;
    }

    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return reply.status(401).send({
        message: "Unauthorized",
        success: false,
      });
    }

    const bearer = authHeader.split(" ")[1];
    checkToken(bearer);
  } catch (_err) {
    return reply.status(401).send({
      message: "Unauthorized",
      success: false,
    });
  }
});

const start = async () => {
  try {
    try {
      await prisma.$connect();
      console.log("Connected to Prisma database successfully");
    } catch (e) {
      console.warn("Prisma connection warning:", e);
    }

    const port = Number(process.env.PORT) || 5003;

    server.listen({ port, host: "0.0.0.0" }, async (err, address) => {
      if (err) {
        console.error(err);
        process.exit(1);
      }

      const client = track();
      client.capture({
        event: "server_started",
        distinctId: "uuid",
      });
      client.shutdownAsync();
      console.info(`ServiceHub Server listening on ${address}`);
    });

    setInterval(() => getEmails(), 60000);
  } catch (err) {
    console.error("Server error:", err);
    await prisma.$disconnect();
    process.exit(1);
  }
};

start();
