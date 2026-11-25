<div align="center">
  <img src="apps/client/public/login.svg" alt="ServiceHub" width="540" />
  <br />
  <p><strong>Internal IT Ticketing &amp; Service Desk Platform</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Frontend-Next.js%2013-blue?style=flat-square" alt="Frontend" />
    <img src="https://img.shields.io/badge/Backend-Fastify%20%2B%20Prisma-indigo?style=flat-square" alt="Backend" />
    <img src="https://img.shields.io/badge/Database-PostgreSQL-336791?style=flat-square" alt="Database" />
    <img src="https://img.shields.io/badge/Theme-Light%20%2F%20Dark-amber?style=flat-square" alt="Theme" />
  </p>
</div>

---

## 📌 Overview

**ServiceHub** is an internal IT ticketing, incident management, and employee request portal. It provides engineering teams, support staff, and employees with a fast, modern platform to raise issues, manage service queues, track resolution lifecycles, and collaborate in real time.

---

## ✨ Features & Capabilities

### 🎫 Comprehensive Ticket Management
- **Structured Identifiers**: Auto-generated ticket tracking codes (`INC-2026-XXXXXX`, `REQ-2026-XXXXXX`).
- **Dynamic Prioritization**: Low, Medium, High, and Critical priority flags.
- **State Workflow**: Open, In Progress, Review, and Resolved lifecycle management.
- **Rich Document Editor**: Block-based editor for detailed ticket descriptions, steps to reproduce, and logs.
- **Comments & Activity Stream**: Public replies and internal notes with timestamped audit history.
- **Assignment & Transfers**: Instant transfer of tickets between IT specialists and departments.

### 📊 Modern User Experience
- **Compact Dashboard**: Real-time summary of open tickets, resolved count, and unassigned queues.
- **Multiple Views**: Filterable ticket lists and interactive Kanban board by status.
- **Service Catalog, Knowledge Base & Reports**: Standardized request fulfillment, self-service SOPs, and SLA analytics.
- **Universal Keyboard Shortcuts**: Fast single-key navigation across the entire application:
  - `c` : Create new ticket modal
  - `h` : Go to Dashboard
  - `t` : View all tickets
  - `o` : Open tickets queue
  - `f` : Closed / resolved tickets
  - `d` : Knowledge Notes / Documentation
  - `k` : Knowledge Base
  - `s` : Service Catalog
  - `r` : Reports
  - `a` : Administration panel
  - `[` : Toggle sidebar
- **Clean Theme Engine**: One-click switching between **Light** and **Dark** modes with persistent preference storage.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or later
- **PostgreSQL**: v14 or later (running locally or via Docker)

### Step 1: Install Dependencies

```bash
corepack enable
yarn install
```

### Step 2: Configure & Start PostgreSQL

```bash
docker run -d \
  --name servicehub-postgres \
  -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=servicehub \
  postgres:15-alpine
```

### Step 3: Configure Environment Variables

**Backend (`apps/api/.env`):**
```env
DB_USERNAME="postgres"
DB_PASSWORD="postgres"
DB_HOST="localhost"
DB_PORT="5432"
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/servicehub?schema=public"
SECRET="replace-with-base64-secret"
PORT=5003
```

**Frontend (`apps/client/.env.local`):**
```env
NEXT_PUBLIC_API_URL="http://localhost:5003"
NEXT_PUBLIC_CLIENT_VERSION="1.0.0"
```

### Step 4: Push Schema & Seed Data

```bash
cd apps/api
npx prisma db push
node src/prisma/seed.js
```

### Step 5: Start Development Servers

```bash
# API (port 5003)
cd apps/api && yarn dev

# Client (port 3005)
cd apps/client && npx next dev -p 3005
```

Open **[http://localhost:3005](http://localhost:3005)** in your browser.

---

## 🔐 Seeded Development Accounts

Configured by `apps/api/src/prisma/seed.js` (default password `ServiceHub@2026`, override via `SEED_DEFAULT_PASSWORD`):

| Role | Email | Access Level |
|---|---|---|
| **Super Admin** | `aarav.sharma@servicehub.local` | Full platform administration |
| **IT Support Agent** | `neha.patil@servicehub.local` | Ticket resolution & queue management |
| **IT Support Agent** | `rahul.deshmukh@servicehub.local` | Ticket operations & assignments |
| **Employee** | `priya.kulkarni@servicehub.local` | Self-service ticket logging |
