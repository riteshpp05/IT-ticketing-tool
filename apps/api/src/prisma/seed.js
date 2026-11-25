const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ServiceHub database...");

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { name: "Super Admin" },
    update: {},
    create: {
      name: "Super Admin",
      description: "Full system administration across ServiceHub",
      isDefault: false,
      permissions: [
        "issue::create", "issue::read", "issue::update", "issue::delete",
        "issue::assign", "issue::transfer", "issue::comment",
        "user::create", "user::read", "user::update", "user::delete", "user::manage",
        "role::create", "role::read", "role::update", "role::delete", "role::manage",
        "client::create", "client::read", "client::update", "client::delete",
        "document::create", "document::read", "document::update", "document::delete",
        "webhook::create", "webhook::read", "webhook::delete",
        "settings::view", "settings::manage", "email_template::manage",
        "time_entry::create", "time_entry::read",
        "admin::access", "admin::panel", "sla::manage", "catalog::manage", "report::view"
      ],
    },
  });

  const agentRole = await prisma.role.upsert({
    where: { name: "IT Support Agent" },
    update: {},
    create: {
      name: "IT Support Agent",
      description: "Can triage, assign, update, and resolve enterprise tickets",
      isDefault: false,
      permissions: [
        "issue::create", "issue::read", "issue::update", "issue::assign",
        "issue::transfer", "issue::comment", "user::read", "client::read",
        "document::create", "document::read", "document::update",
        "time_entry::create", "time_entry::read", "report::view"
      ],
    },
  });

  const employeeRole = await prisma.role.upsert({
    where: { name: "Employee" },
    update: {},
    create: {
      name: "Employee",
      description: "Standard employee requester role",
      isDefault: true,
      permissions: [
        "issue::create", "issue::read", "issue::comment",
        "document::create", "document::read", "document::update"
      ],
    },
  });

  // 2. Departments
  const departments = [
    { name: "IT Infrastructure", code: "INFRA", description: "Networks, VPN, Server, Data Center & Cloud Services" },
    { name: "SAP Solutions", code: "SAP", description: "SAP S/4HANA, BTP, ERP workflows & authorization" },
    { name: "Application Support", code: "APPS", description: "Enterprise tools, Microsoft 365, internal portals" },
    { name: "Information Security", code: "SEC", description: "Cybersecurity, IAM, endpoint compliance, access audits" },
    { name: "Human Resources", code: "HR", description: "Employee onboarding, IT provisioning & transfers" },
    { name: "Finance & Accounts", code: "FIN", description: "Financial systems, procurement, billing systems" },
    { name: "Administration", code: "ADMIN", description: "Facilities, physical security, asset management" },
  ];

  const deptMap = {};
  for (const dept of departments) {
    const created = await prisma.department.upsert({
      where: { name: dept.name },
      update: { code: dept.code, description: dept.description },
      create: dept,
    });
    deptMap[dept.name] = created;
  }

  // 3. Teams
  const teams = [
    "Tier 1 Service Desk",
    "Tier 2 Desktop & Hardware",
    "Network Operations (NOC)",
    "SAP Technical & Functional",
    "Cloud & Infrastructure",
    "Cyber Defense & Security",
  ];
  const teamMap = {};
  for (const teamName of teams) {
    let t = await prisma.team.findFirst({ where: { name: teamName } });
    if (!t) {
      t = await prisma.team.create({ data: { name: teamName } });
    }
    teamMap[teamName] = t;
  }

  // 4. Categories & Subcategories
  const categoryStructure = [
    {
      dept: "IT Infrastructure",
      name: "Hardware",
      subcategories: ["Laptop / Desktop", "Monitor & Peripherals", "Office Printer / Scanner", "Docking Station"],
    },
    {
      dept: "IT Infrastructure",
      name: "Network & Connectivity",
      subcategories: ["Corporate VPN Access", "Office Wi-Fi Connection", "LAN / Port Activation", "Firewall Whitelisting"],
    },
    {
      dept: "Application Support",
      name: "Software & Applications",
      subcategories: ["Operating System Issue", "Software Installation", "License Renewal", "Development Tooling"],
    },
    {
      dept: "Application Support",
      name: "Microsoft 365",
      subcategories: ["Outlook / Exchange Email", "Microsoft Teams", "SharePoint / OneDrive", "M365 License Allocation"],
    },
    {
      dept: "SAP Solutions",
      name: "SAP ERP",
      subcategories: ["SAP S/4HANA Access", "Role / Authorization Change", "SAP GUI Connection", "Batch Job / Transaction Failure"],
    },
    {
      dept: "Information Security",
      name: "Security & Access",
      subcategories: ["Password Reset / MFA", "Privileged Access Request", "Phishing / Security Incident", "USB / Removable Media Access"],
    },
  ];

  const catMap = {};
  const subcatMap = {};
  for (const cat of categoryStructure) {
    let existingCat = await prisma.category.findFirst({
      where: { name: cat.name },
    });
    if (!existingCat) {
      existingCat = await prisma.category.create({
        data: {
          name: cat.name,
          departmentId: deptMap[cat.dept]?.id,
          active: true,
        },
      });
    }
    catMap[cat.name] = existingCat;

    for (const subName of cat.subcategories) {
      let existingSub = await prisma.subcategory.findFirst({
        where: { name: subName, categoryId: existingCat.id },
      });
      if (!existingSub) {
        existingSub = await prisma.subcategory.create({
          data: {
            name: subName,
            categoryId: existingCat.id,
            active: true,
          },
        });
      }
      subcatMap[subName] = existingSub;
    }
  }

  // 5. SLA Policies
  const slaPolicies = [
    {
      name: "P1 - Critical SLA",
      description: "Business stoppage or broad outage. Response 15 min, Resolution 2 hours",
      priority: "Critical",
      firstResponseMinutes: 15,
      resolutionMinutes: 120,
    },
    {
      name: "P2 - High SLA",
      description: "Severe business impact for key workflow. Response 30 min, Resolution 4 hours",
      priority: "High",
      firstResponseMinutes: 30,
      resolutionMinutes: 240,
    },
    {
      name: "P3 - Medium SLA",
      description: "Standard service disruptions. Response 2 hours, Resolution 8 hours (1 business day)",
      priority: "Medium",
      firstResponseMinutes: 120,
      resolutionMinutes: 480,
    },
    {
      name: "P4 - Low SLA",
      description: "Informational or non-urgent request. Response 8 hours, Resolution 3 business days",
      priority: "Low",
      firstResponseMinutes: 480,
      resolutionMinutes: 1440,
    },
  ];

  const slaMap = {};
  for (const policy of slaPolicies) {
    const p = await prisma.sLAPolicy.upsert({
      where: { name: policy.name },
      update: policy,
      create: policy,
    });
    slaMap[policy.priority] = p;
  }

  // 6. Enterprise Users
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || "ServiceHub@2026";
  const defaultPasswordHash = await bcrypt.hash(defaultPassword, 10);

  const users = [
    {
      name: "Aarav Sharma",
      email: "aarav.sharma@servicehub.local",
      isAdmin: true,
      departmentId: deptMap["IT Infrastructure"]?.id,
      teamId: teamMap["Cloud & Infrastructure"]?.id,
      roleId: adminRole.id,
      external_user: false,
    },
    {
      name: "Neha Patil",
      email: "neha.patil@servicehub.local",
      isAdmin: false,
      departmentId: deptMap["IT Infrastructure"]?.id,
      teamId: teamMap["Tier 1 Service Desk"]?.id,
      roleId: agentRole.id,
      external_user: false,
    },
    {
      name: "Rahul Deshmukh",
      email: "rahul.deshmukh@servicehub.local",
      isAdmin: false,
      departmentId: deptMap["SAP Solutions"]?.id,
      teamId: teamMap["SAP Technical & Functional"]?.id,
      roleId: agentRole.id,
      external_user: false,
    },
    {
      name: "Priya Kulkarni",
      email: "priya.kulkarni@servicehub.local",
      isAdmin: false,
      departmentId: deptMap["Finance & Accounts"]?.id,
      roleId: employeeRole.id,
      external_user: false,
    },
    {
      name: "Vikram Joshi",
      email: "vikram.joshi@servicehub.local",
      isAdmin: false,
      departmentId: deptMap["Human Resources"]?.id,
      roleId: employeeRole.id,
      external_user: false,
    },
  ];

  const userMap = {};
  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        isAdmin: u.isAdmin,
        departmentId: u.departmentId,
        teamId: u.teamId,
        password: defaultPasswordHash,
        firstLogin: false,
        external_user: u.external_user,
        roles: { set: [{ id: u.roleId }] },
      },
      create: {
        name: u.name,
        email: u.email,
        password: defaultPasswordHash,
        isAdmin: u.isAdmin,
        language: "en",
        departmentId: u.departmentId,
        teamId: u.teamId,
        firstLogin: false,
        external_user: u.external_user,
        roles: { connect: [{ id: u.roleId }] },
      },
    });
    userMap[u.name] = user;
  }

  // Set system config
  let conf = await prisma.config.findFirst();
  if (!conf) {
    conf = await prisma.config.create({
      data: {
        gh_version: "1.0.0",
        client_version: "1.0.0",
        encryption_key: crypto.randomBytes(32),
        first_time_setup: false,
        roles_active: true,
      },
    });
  } else {
    await prisma.config.update({
      where: { id: conf.id },
      data: { first_time_setup: false, client_version: "1.0.0", roles_active: true },
    });
  }

  // 7. Service Catalog Items
  const catalogItems = [
    {
      name: "Request Replacement Laptop",
      category: "Hardware",
      description: "Request standard high-performance engineering workstation or laptop replacement.",
      icon: "Laptop",
      requiresApproval: true,
      expectedSlaHours: 48,
      responsibleTeam: "Tier 2 Desktop & Hardware",
    },
    {
      name: "Request SAP S/4HANA Access",
      category: "SAP Solutions",
      description: "Authorization request for SAP transaction codes, cost centers, or role assignment.",
      icon: "Database",
      requiresApproval: true,
      expectedSlaHours: 24,
      responsibleTeam: "SAP Technical & Functional",
    },
    {
      name: "Corporate VPN & Remote Gateway",
      category: "Network",
      description: "Secure remote connectivity profile setup for home or travel use.",
      icon: "Shield",
      requiresApproval: false,
      expectedSlaHours: 4,
      responsibleTeam: "Network Operations (NOC)",
    },
    {
      name: "Microsoft 365 & Teams License",
      category: "Software",
      description: "Request enterprise Microsoft 365 E5 license, Teams calling, or mailbox quota extension.",
      icon: "Mail",
      requiresApproval: true,
      expectedSlaHours: 12,
      responsibleTeam: "Application Support",
    },
    {
      name: "Software Installation / License",
      category: "Software",
      description: "Request developer software (Docker, JetBrains, VS Code, Python, Node.js) with compliance approval.",
      icon: "Code",
      requiresApproval: false,
      expectedSlaHours: 8,
      responsibleTeam: "Tier 1 Service Desk",
    },
    {
      name: "Password Reset & MFA Assistance",
      category: "Security",
      description: "Self-service or assisted reset for Active Directory, SSO, or Authenticator device sync.",
      icon: "Key",
      requiresApproval: false,
      expectedSlaHours: 1,
      responsibleTeam: "Tier 1 Service Desk",
    },
  ];

  for (const item of catalogItems) {
    const existing = await prisma.serviceCatalogItem.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.serviceCatalogItem.create({ data: item });
    }
  }

  // 8. Knowledge Base Articles
  const kbArticles = [
    {
      title: "How to Connect to Corporate VPN (GlobalProtect)",
      content: `### Connecting to Corporate VPN\n\n1. Launch the **Palo Alto GlobalProtect** client on your laptop.\n2. In the Portal address field, enter: \`vpn.servicehub.local\`.\n3. Click **Connect**.\n4. When prompted, authenticate using your corporate single sign-on credentials (\`user@servicehub.local\`) and approve the push notification on your Microsoft Authenticator.\n5. Once connected, your status indicator will display a green checkmark.\n\n*Note:* Split-tunneling is enabled for standard web browsing, while internal ERP and code repositories route securely through the corporate tunnel.`,
      tags: ["vpn", "network", "remote-access", "globalprotect"],
      author: "Neha Patil",
      public: true,
    },
    {
      title: "Setting Up Microsoft 365 and Teams on New Device",
      content: `### Microsoft 365 Enterprise Configuration Guide\n\n1. Navigate to \`https://portal.office.com\` and log in with your corporate credentials.\n2. Click **Install Office** to download the standard corporate enterprise package.\n3. Open Microsoft Teams and sign in.\n4. Ensure notifications are permitted for urgent IT and project alerts.\n\nFor mobile setup, download Outlook and Teams from the Company Portal app managed via Microsoft Intune.`,
      tags: ["microsoft365", "teams", "outlook", "office"],
      author: "Aarav Sharma",
      public: true,
    },
    {
      title: "Requesting SAP S/4HANA Authorization & Role Elevation",
      content: `### SAP Authorization Workflow\n\nAll SAP user authorizations follow the corporate Segregation of Duties (SoD) policy:\n\n1. Submit a Service Request via ServiceHub under **Service Catalog -> SAP S/4HANA Access**.\n2. Provide the specific transaction codes (\`FB03\`, \`ME23N\`, etc.) or business role required.\n3. State the cost center and business justification.\n4. Your reporting manager will receive an approval prompt in ServiceHub.\n5. Once approved, the SAP Basis team completes role assignment within 24 hours.`,
      tags: ["sap", "s4hana", "erp", "authorization", "roles"],
      author: "Rahul Deshmukh",
      public: true,
    },
    {
      title: "Wi-Fi Connectivity Guide: Corporate Wireless Network",
      content: `### Connecting to the Office Wireless Network\n\n- **SSID:** \`ServiceHub-Secure\`\n- **Security:** WPA3-Enterprise (802.1X)\n- **EAP Method:** PEAP\n- **Phase 2 Authentication:** MSCHAPv2\n- **Identity:** Your complete corporate email address\n- **Password:** Your Windows Domain Password\n\nIf the connection certificate prompt appears, verify the server fingerprint matches \`radius.internal.servicehub.local\` and click **Trust**.`,
      tags: ["wifi", "network", "office", "infrastructure"],
      author: "Neha Patil",
      public: true,
    },
  ];

  for (const kb of kbArticles) {
    const existing = await prisma.knowledgeBase.findFirst({ where: { title: kb.title } });
    if (!existing) {
      await prisma.knowledgeBase.create({ data: kb });
    }
  }

  // 9. Sample Enterprise Tickets
  const sampleTickets = [
    {
      ticketCode: "INC-2026-000124",
      title: "Unable to connect to corporate VPN after password update",
      detail: JSON.stringify({
        blocks: [
          {
            type: "paragraph",
            content: "After changing my Active Directory password this morning, the GlobalProtect VPN client fails with authentication error (Code 504). Authenticator prompt is not triggering.",
          },
        ],
      }),
      priority: "high",
      impact: "High",
      urgency: "High",
      status: "in_progress",
      type: "incident",
      location: "Pune Headquarters - Tower B",
      contactMethod: "Microsoft Teams",
      name: "Priya Kulkarni",
      email: "priya.kulkarni@servicehub.local",
      departmentId: deptMap["IT Infrastructure"]?.id,
      categoryId: catMap["Network & Connectivity"]?.id,
      subcategoryId: subcatMap["Corporate VPN Access"]?.id,
      slaPolicyId: slaMap["High"]?.id,
      userId: userMap["Neha Patil"]?.id,
      isComplete: false,
      fromImap: false,
      createdBy: {
        id: userMap["Priya Kulkarni"]?.id,
        name: "Priya Kulkarni",
        email: "priya.kulkarni@servicehub.local",
      },
    },
    {
      ticketCode: "REQ-2026-000125",
      title: "Request SAP S/4HANA display access for quarterly audit",
      detail: JSON.stringify({
        blocks: [
          {
            type: "paragraph",
            content: "Need read-only access to SAP GL accounts (FBL3N) for the statutory internal audit scheduled through next Friday.",
          },
        ],
      }),
      priority: "medium",
      impact: "Medium",
      urgency: "Medium",
      status: "needs_support",
      type: "service",
      location: "Mumbai Corporate Office",
      contactMethod: "Email",
      name: "Vikram Joshi",
      email: "vikram.joshi@servicehub.local",
      departmentId: deptMap["SAP Solutions"]?.id,
      categoryId: catMap["SAP ERP"]?.id,
      subcategoryId: subcatMap["SAP S/4HANA Access"]?.id,
      slaPolicyId: slaMap["Medium"]?.id,
      userId: userMap["Rahul Deshmukh"]?.id,
      isComplete: false,
      fromImap: false,
      createdBy: {
        id: userMap["Vikram Joshi"]?.id,
        name: "Vikram Joshi",
        email: "vikram.joshi@servicehub.local",
      },
    },
    {
      ticketCode: "INC-2026-000126",
      title: "External 4K Monitor flickering over HDMI dock",
      detail: JSON.stringify({
        blocks: [
          {
            type: "paragraph",
            content: "Dell 27-inch secondary monitor blinks black every 15-20 seconds when connected via the USB-C dock station.",
          },
        ],
      }),
      priority: "low",
      impact: "Low",
      urgency: "Low",
      status: "needs_support",
      type: "support",
      location: "Bengaluru Tech Hub - Floor 3",
      contactMethod: "In Person",
      name: "Priya Kulkarni",
      email: "priya.kulkarni@servicehub.local",
      departmentId: deptMap["IT Infrastructure"]?.id,
      categoryId: catMap["Hardware"]?.id,
      subcategoryId: subcatMap["Monitor & Peripherals"]?.id,
      slaPolicyId: slaMap["Low"]?.id,
      isComplete: false,
      fromImap: false,
      createdBy: {
        id: userMap["Priya Kulkarni"]?.id,
        name: "Priya Kulkarni",
        email: "priya.kulkarni@servicehub.local",
      },
    },
    {
      ticketCode: "REQ-2026-000120",
      title: "Install Python 3.12 & Docker Desktop on developer machine",
      detail: JSON.stringify({
        blocks: [
          {
            type: "paragraph",
            content: "Approved workstation provisioning for project development environment. Software installed and verified with company baseline.",
          },
        ],
      }),
      priority: "medium",
      impact: "Medium",
      urgency: "Medium",
      status: "done",
      type: "service",
      location: "Pune Headquarters - Tower A",
      contactMethod: "Email",
      name: "Vikram Joshi",
      email: "vikram.joshi@servicehub.local",
      departmentId: deptMap["Application Support"]?.id,
      categoryId: catMap["Software & Applications"]?.id,
      subcategoryId: subcatMap["Development Tooling"]?.id,
      slaPolicyId: slaMap["Medium"]?.id,
      userId: userMap["Aarav Sharma"]?.id,
      isComplete: true,
      resolvedAt: new Date(Date.now() - 3600000 * 24),
      fromImap: false,
      createdBy: {
        id: userMap["Vikram Joshi"]?.id,
        name: "Vikram Joshi",
        email: "vikram.joshi@servicehub.local",
      },
    },
  ];

  for (const t of sampleTickets) {
    const existing = await prisma.ticket.findFirst({
      where: { ticketCode: t.ticketCode },
    });
    if (!existing) {
      const createdTicket = await prisma.ticket.create({ data: t });

      // Add sample initial comments
      if (t.ticketCode === "INC-2026-000124") {
        await prisma.comment.create({
          data: {
            text: "Initial triage completed. Verifying Active Directory Kerberos ticket and MFA device token sync.",
            public: true,
            ticketId: createdTicket.id,
            userId: userMap["Neha Patil"]?.id,
          },
        });
        await prisma.comment.create({
          data: {
            text: "[INTERNAL NOTE] RADIUS log shows radius_server returned MS-CHAP-Error: E=691 R=0. User password sync delay detected in primary DC.",
            public: false,
            ticketId: createdTicket.id,
            userId: userMap["Neha Patil"]?.id,
          },
        });
      }
    }
  }

  // 10. Audit log entries
  await prisma.auditLog.create({
    data: {
      action: "TICKET_CREATED",
      entity: "Ticket",
      entityId: "INC-2026-000124",
      newValue: { code: "INC-2026-000124", title: "Unable to connect to corporate VPN" },
      actorId: userMap["Priya Kulkarni"]?.id,
      ipAddress: "192.168.10.42",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
    },
  });

  console.log("Seeding completed successfully for ServiceHub!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
