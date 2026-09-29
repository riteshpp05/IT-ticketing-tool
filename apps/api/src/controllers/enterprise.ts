import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { requirePermission } from "../lib/roles";
import { checkSession } from "../lib/session";
import { prisma } from "../prisma";

export function enterpriseRoutes(fastify: FastifyInstance) {
  // -------------------------------------------------------------
  // DEPARTMENTS
  // -------------------------------------------------------------
  fastify.get("/api/v1/departments", async (request: FastifyRequest, reply: FastifyReply) => {
    const departments = await prisma.department.findMany({
      where: { active: true },
      include: {
        categories: {
          include: {
            subcategories: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });
    reply.send({ success: true, departments });
  });

  fastify.post("/api/v1/departments", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { name, code, description }: any = request.body;
    const department = await prisma.department.create({
      data: { name, code, description, active: true },
    });
    reply.send({ success: true, department });
  });

  // -------------------------------------------------------------
  // CATEGORIES & SUBCATEGORIES
  // -------------------------------------------------------------
  fastify.get("/api/v1/categories", async (request: FastifyRequest, reply: FastifyReply) => {
    const categories = await prisma.category.findMany({
      where: { active: true },
      include: {
        department: true,
        subcategories: {
          where: { active: true },
        },
      },
      orderBy: { name: "asc" },
    });
    reply.send({ success: true, categories });
  });

  fastify.post("/api/v1/categories", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { name, description, departmentId }: any = request.body;
    const category = await prisma.category.create({
      data: { name, description, departmentId, active: true },
    });
    reply.send({ success: true, category });
  });

  fastify.post("/api/v1/categories/:id/subcategories", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { id }: any = request.params;
    const { name, description }: any = request.body;
    const subcategory = await prisma.subcategory.create({
      data: { name, description, categoryId: id, active: true },
    });
    reply.send({ success: true, subcategory });
  });

  // -------------------------------------------------------------
  // SLA POLICIES & ESCALATION RULES
  // -------------------------------------------------------------
  fastify.get("/api/v1/sla/policies", async (request: FastifyRequest, reply: FastifyReply) => {
    const policies = await prisma.sLAPolicy.findMany({
      where: { active: true },
      include: {
        escalationRules: true,
      },
      orderBy: { priority: "asc" },
    });
    reply.send({ success: true, policies });
  });

  fastify.post("/api/v1/sla/policies", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { name, description, priority, firstResponseMinutes, resolutionMinutes }: any = request.body;
    const policy = await prisma.sLAPolicy.create({
      data: {
        name,
        description,
        priority,
        firstResponseMinutes: Number(firstResponseMinutes),
        resolutionMinutes: Number(resolutionMinutes),
        active: true,
      },
    });
    reply.send({ success: true, policy });
  });

  // -------------------------------------------------------------
  // SERVICE CATALOG
  // -------------------------------------------------------------
  fastify.get("/api/v1/service-catalog", async (request: FastifyRequest, reply: FastifyReply) => {
    const items = await prisma.serviceCatalogItem.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
    });
    reply.send({ success: true, items });
  });

  fastify.post("/api/v1/service-catalog", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const { name, description, category, icon, requiresApproval, expectedSlaHours, responsibleTeam }: any = request.body;
    const item = await prisma.serviceCatalogItem.create({
      data: {
        name,
        description,
        category: category || "General IT",
        icon: icon || "Server",
        requiresApproval: Boolean(requiresApproval),
        expectedSlaHours: Number(expectedSlaHours || 24),
        responsibleTeam: responsibleTeam || "IT Support",
        active: true,
      },
    });
    reply.send({ success: true, item });
  });

  fastify.post("/api/v1/service-requests/create", async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await checkSession(request);
    const { serviceItemId, title, justification, details }: any = request.body;

    const count = await prisma.serviceRequest.count();
    const year = new Date().getFullYear();
    const requestCode = `REQ-${year}-${String(count + 1).padStart(6, "0")}`;

    const serviceRequest = await prisma.serviceRequest.create({
      data: {
        requestCode,
        title,
        justification,
        details: details || {},
        serviceItemId,
        requesterId: user!.id,
        status: "Pending",
      },
      include: {
        serviceItem: true,
      },
    });

    // If requires approval, create pending approval record
    if (serviceRequest.serviceItem.requiresApproval) {
      await prisma.approval.create({
        data: {
          serviceRequestId: serviceRequest.id,
          status: "Pending",
          approverRole: "Reporting Manager / IT Lead",
          comments: "Awaiting review",
        },
      });
    }

    reply.send({ success: true, serviceRequest });
  });

  fastify.get("/api/v1/service-requests/my", async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await checkSession(request);
    const requests = await prisma.serviceRequest.findMany({
      where: { requesterId: user!.id },
      include: {
        serviceItem: true,
        approvals: true,
      },
      orderBy: { createdAt: "desc" },
    });
    reply.send({ success: true, requests });
  });

  // -------------------------------------------------------------
  // KNOWLEDGE BASE
  // -------------------------------------------------------------
  fastify.get("/api/v1/knowledge-base", async (request: FastifyRequest, reply: FastifyReply) => {
    const { query }: any = request.query || {};
    let whereClause: any = { public: true };
    if (query && query.trim() !== "") {
      whereClause.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { content: { contains: query, mode: "insensitive" } },
      ];
    }
    const articles = await prisma.knowledgeBase.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });
    reply.send({ success: true, articles });
  });

  fastify.get("/api/v1/knowledge-base/:id", async (request: FastifyRequest, reply: FastifyReply) => {
    const { id }: any = request.params;
    const article = await prisma.knowledgeBase.findUnique({
      where: { id },
    });
    if (!article) {
      return reply.code(404).send({ success: false, message: "Article not found" });
    }
    reply.send({ success: true, article });
  });

  fastify.post("/api/v1/knowledge-base", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const user = await checkSession(request);
    const { title, content, tags, isPublic }: any = request.body;
    const article = await prisma.knowledgeBase.create({
      data: {
        title,
        content,
        tags: Array.isArray(tags) ? tags : (tags ? [tags] : []),
        author: user?.name || "Abhiyanta IT Desk",
        public: isPublic !== undefined ? Boolean(isPublic) : true,
      },
    });
    reply.send({ success: true, article });
  });

  // -------------------------------------------------------------
  // AUDIT LOGS
  // -------------------------------------------------------------
  fastify.get("/api/v1/audit-logs", {
    preHandler: requirePermission(["admin::access"]),
  }, async (request: FastifyRequest, reply: FastifyReply) => {
    const logs = await prisma.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      include: {
        actor: { select: { id: true, name: true, email: true } },
        ticket: { select: { id: true, title: true, ticketCode: true } },
      },
    });
    reply.send({ success: true, logs });
  });

  // -------------------------------------------------------------
  // ENTERPRISE REPORTING & METRICS
  // -------------------------------------------------------------
  fastify.get("/api/v1/reports/metrics", async (request: FastifyRequest, reply: FastifyReply) => {
    const totalTickets = await prisma.ticket.count();
    const openTickets = await prisma.ticket.count({ where: { isComplete: false } });
    const resolvedTickets = await prisma.ticket.count({ where: { isComplete: true } });
    const criticalTickets = await prisma.ticket.count({ where: { priority: "critical", isComplete: false } });
    const breachedSla = await prisma.ticket.count({ where: { slaBreached: true } });
    const unassignedTickets = await prisma.ticket.count({ where: { userId: null, isComplete: false } });

    // Tickets by Department
    const depts = await prisma.department.findMany({
      include: {
        _count: {
          select: { tickets: true },
        },
      },
    });

    // Tickets by Priority
    const priorityCounts = await Promise.all([
      prisma.ticket.count({ where: { priority: "critical" } }),
      prisma.ticket.count({ where: { priority: "high" } }),
      prisma.ticket.count({ where: { priority: "medium" } }),
      prisma.ticket.count({ where: { priority: "low" } }),
    ]);

    reply.send({
      success: true,
      kpis: {
        totalTickets,
        openTickets,
        resolvedTickets,
        criticalTickets,
        breachedSla,
        unassignedTickets,
        slaComplianceRate: totalTickets > 0 ? Math.round(((totalTickets - breachedSla) / totalTickets) * 100) : 100,
      },
      departmentDistribution: depts.map((d) => ({ name: d.name, count: d._count.tickets })),
      priorityDistribution: [
        { priority: "Critical", count: priorityCounts[0] },
        { priority: "High", count: priorityCounts[1] },
        { priority: "Medium", count: priorityCounts[2] },
        { priority: "Low", count: priorityCounts[3] },
      ],
    });
  });
}
