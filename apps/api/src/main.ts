import cors from "@fastify/cors";
import "dotenv/config";
import Fastify, { FastifyInstance } from "fastify";
import multer from "fastify-multer";
import fs from "fs";

import { exec } from "child_process";
import { track } from "./lib/hog";
import { getEmails } from "./lib/imap";
import { checkToken } from "./lib/jwt";
import { prisma } from "./prisma";
import { registerRoutes } from "./routes";

// Ensure the directory exists
const logFilePath = "./logs.log"; // Update this path to a writable location

// Create a writable stream
const logStream = fs.createWriteStream(logFilePath, { flags: "a" });

// Initialize Fastify with logger
const server: FastifyInstance = Fastify({
  logger: {
    stream: logStream, // Use the writable stream
  },
  disableRequestLogging: true,
  trustProxy: true,
});
server.register(cors, {
  origin: "*",

  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
});

server.register(multer.contentParser);

registerRoutes(server);

server.get(
  "/",
  async function (request, response) {
    response.send({ healthy: true, service: "Abhiyanta ServiceHub API", version: "1.0.0" });
  }
);

server.get(
  "/health",
  async function (request, response) {
    let dbStatus = "connected";
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch (e) {
      dbStatus = "disconnected";
    }
    response.send({
      status: "UP",
      database: dbStatus,
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      service: "Abhiyanta ServiceHub Enterprise API",
    });
  }
);


// JWT authentication hook
server.addHook("preHandler", async function (request: any, reply: any) {
  try {
    if (request.url === "/" || request.url === "/health") {
      return true;
    }
    if (request.url === "/api/v1/auth/login" && request.method === "POST") {
      return true;
    }
    if (
      request.url === "/api/v1/ticket/public/create" &&
      request.method === "POST"
    ) {
      return true;
    }
    const bearer = request.headers.authorization!.split(" ")[1];
    checkToken(bearer);

  } catch (err) {
    reply.status(401).send({
      message: "Unauthorized",
      success: false,
    });
  }
});

const start = async () => {
  try {
    // Check database connection and connect
    try {
      await prisma.$connect();
      console.log("Connected to Prisma database successfully");
    } catch (e) {
      console.warn("Prisma connection warning:", e);
    }

    const port = 5003;

    server.listen(
      { port: Number(port), host: "0.0.0.0" },
      async (err, address) => {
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
        console.info(`Abhiyanta ServiceHub Server listening on ${address}`);
      }
    );

    setInterval(() => getEmails(), 60000);
  } catch (err) {
    console.error("Server error:", err);
    await prisma.$disconnect();
    process.exit(1);
  }
};


start();
