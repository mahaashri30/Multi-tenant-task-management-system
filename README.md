# 🚀 Task Master - Multi-Tenant Task Management System

> **Enterprise-grade task management platform** where multiple organizations manage their own tasks with bulletproof tenant isolation, role-based access control, and comprehensive audit trails.

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-22.14.0-brightgreen?style=flat-square&logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.2.0-blue?style=flat-square&logo=react)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-navy?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Supported-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**[Features](#-features) • [Quick Start](#-quick-start) • [Architecture](#-architecture) • [Demo](#-demo) • [API Docs](#-api-documentation)**

</div>

---

## 🛠️ Tech Stack

| Category | Technologies |
|----------|---------------|
| **Frontend** | React 18 • Vite • Tailwind CSS • React Router • Zustand • React Hook Form • Zod |
| **Backend** | Node.js • Express.js • Prisma ORM • PostgreSQL • JWT • bcryptjs |
| **DevOps** | Docker • Docker Compose • CI/CD Ready |
| **Architecture** | Modular Layered • Clean Code • SOLID Principles |

## ✨ Features

### 🔐 **Security & Multi-Tenancy**
- ✅ Strict multi-tenant isolation with shared database model
- ✅ Every query automatically scoped to user's organization
- ✅ Cross-tenant data access completely prevented
- ✅ bcryptjs password hashing (10 rounds)
- ✅ JWT authentication with organization-scoped tokens (24h expiration)

### 👥 **Role-Based Access Control (RBAC)**
- ✅ Two-tier role system: ADMIN & MEMBER
- ✅ Granular permissions enforced at middleware, service, and repository layers
- ✅ ADMIN: Manage all tasks, users, view audit logs
- ✅ MEMBER: Create own tasks, edit own tasks, view organization tasks
- ✅ Dynamic role assignment and modification

### 📋 **Task Management**
- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ Rich task properties: title, description, priority, status, due date, assignee
- ✅ Advanced filtering by status, priority, assignee
- ✅ Pagination with customizable limits
- ✅ Task assignment to team members

### 📊 **Audit & Compliance**
- ✅ Comprehensive audit logging for all mutations
- ✅ Track who changed what, when, and how
- ✅ Before/after data snapshots for full traceability
- ✅ Audit log viewer restricted to admins
- ✅ Compliance-ready audit trail

### 🎨 **User Experience**
- ✅ Brutalism-themed premium UI with custom color palette
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Real-time user list auto-refresh
- ✅ Smooth form validation with Zod
- ✅ Protected routes with automatic login redirect
- ✅ Loading states and error handling

### 🐳 **Deployment Ready**
- ✅ Complete Docker containerization
- ✅ docker-compose.yaml with 3-service orchestration
- ✅ PostgreSQL, Backend, and Frontend in one command
- ✅ Environment-based configuration
- ✅ Production-ready security settings

---

## 🏗️ Architecture

### Request Flow

```
┌─────────────┐
│   Client    │
│  (React)    │
└──────┬──────┘
       │ HTTP Request + JWT
       ▼
┌──────────────────────────────────────┐
│   Express Middleware Stack           │
├──────────────────────────────────────┤
│ 1️⃣ Auth Middleware    (JWT Verify)  │
│ 2️⃣ Tenant Middleware  (Set Context) │
│ 3️⃣ Role Middleware    (RBAC Check)  │
│ 4️⃣ Validation         (Zod Schema)  │
└──────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│   Controller Layer                   │
│   (Request Parsing & Response)       │
└──────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│   Service Layer                      │
│   (Business Logic & RBAC Enforcement)│
└──────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│   Repository Layer                   │
│   (All queries include organizationId)
└──────────────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│   PostgreSQL Database                │
│   (Shared Schema, Tenant Isolated)   │
└──────────────────────────────────────┘
```

### Multi-Tenancy Strategy: Shared Database + Tenant Discriminator

```javascript
// ✅ SAFE QUERY - includes organizationId filter
const task = await prisma.task.findFirst({
  where: { 
    id: taskId, 
    organizationId: req.user.organizationId  // 🔒 TENANT ISOLATION
  }
});

// ❌ UNSAFE QUERY - would expose cross-tenant data
const task = await prisma.task.findUnique({ where: { id: taskId } });
```

**Why This Approach?**
1. **Data Isolation**: Every tenant-scoped table has `organizationId` column
2. **Query Safety**: All reads/writes filtered by `organizationId` in service layer
3. **Middleware Protection**: `attachTenantContext()` ensures tenant context on protected routes
4. **Repository Pattern**: Database access layer never omits `organizationId` filter

### Database Schema

```
Organization (1) ──── (N) User
     │                   │
     ├─── (N) Task       ├─ createdTasks
     └─── (N) AuditLog   └─ assignedTasks
```

| Table | Purpose | Tenant Filter |
|-------|---------|---|
| **Organization** | Tenant container | N/A (top-level) |
| **User** | Users per org with roles | organizationId |
| **Task** | Tasks per org with RBAC | organizationId |
| **AuditLog** | Compliance trail per org | organizationId |

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended) 🐳

```bash
# Clone the repository
git clone https://github.com/mahaashri30/Multi-tenant-task-management-system.git
cd Multi_tenant

# Start all services (PostgreSQL + Backend + Frontend)
docker-compose up

# In a new terminal, run migrations
docker-compose exec server npx prisma migrate deploy

# Access the application
# 🌐 Frontend: http://localhost:5173
# 🔌 Backend API: http://localhost:5000
```

### Option 2: Local Development 💻

#### Backend Setup

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Update DATABASE_URL to your PostgreSQL connection

# Create database
createdb multi_tenant_db

# Run migrations
npx prisma migrate dev

# Seed sample data (optional)
npm run seed

# Start server
npm run dev
# Backend running on http://localhost:5000
```

#### Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend running on http://localhost:5173
```

---

## 🎯 Demo

### Demo Credentials (Pre-seeded)

**Organization 1: Acme Corporation**
```
👤 Admin Account
   Email: admin@acme.com
   Password: password123
   Role: ADMIN ⭐

👤 Team Members
   john@acme.com / password123 (MEMBER)
   jane@acme.com / password123 (MEMBER)
```

**Organization 2: TechStart Inc**
```
👤 Admin Account
   Email: admin@techstart.com
   Password: password123
   Role: ADMIN ⭐

👤 Team Member
   mike@techstart.com / password123 (MEMBER)
```

### Try It Out! 🎮

1. **Login** as `admin@acme.com` with password `password123`
2. **Create a Task** - Click "Create Task" button
3. **Assign to Team** - Select john@acme.com or jane@acme.com
4. **View Team** - Go to Users tab to see all org members
5. **Create User** - As admin, create new team members automatically
6. **View Audit Log** - See who changed what and when
7. **Logout** - Sign out and try another org account

---

## 📖 RBAC Permission Matrix

| Feature | ADMIN | MEMBER | Guest |
|---------|-------|--------|-------|
| **Tasks** | | | |
| Create Task | ✅ | ✅ | ❌ |
| View All Tasks | ✅ | ✅ | ❌ |
| Edit Any Task | ✅ | Own Only | ❌ |
| Delete Any Task | ✅ | Own Only | ❌ |
| Assign Task | ✅ | Own Only | ❌ |
| **Users** | | | |
| View All Users | ✅ | ❌ | ❌ |
| Create User | ✅ | ❌ | ❌ |
| Modify User Role | ✅ | ❌ | ❌ |
| **Audit** | | | |
| View Audit Logs | ✅ | ❌ | ❌ |
| Download Logs | ✅ | ❌ | ❌ |

---

## 📡 API Documentation

### Authentication Endpoints

#### 🔓 Register New Organization & User
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "founder@startup.com",
  "password": "SecurePassword123!",
  "name": "John Founder",
  "organizationName": "My Startup Inc"
}

Response (201 Created):
{
  "user": {
    "id": "uuid",
    "email": "founder@startup.com",
    "name": "John Founder",
    "role": "ADMIN",
    "organizationId": "uuid"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 🔑 Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@acme.com",
  "password": "password123"
}

Response (200 OK):
{
  "user": { ... },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### 👤 Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>

Response (200 OK):
{
  "id": "uuid",
  "email": "admin@acme.com",
  "name": "Alice Admin",
  "role": "ADMIN",
  "organizationId": "uuid"
}
```

### Task Endpoints

#### 📚 List Tasks
```
GET /api/tasks?status=TODO&priority=HIGH&limit=10&offset=0
Authorization: Bearer <token>

Query Parameters:
  - status: TODO | IN_PROGRESS | DONE
  - priority: LOW | MEDIUM | HIGH
  - assignedToId: user-uuid
  - search: string (searches title & description)
  - limit: 1-100 (default: 50)
  - offset: 0+ (for pagination)

Response (200 OK):
{
  "tasks": [
    {
      "id": "uuid",
      "title": "Design homepage",
      "description": "Create landing page mockup",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "dueDate": "2024-02-15T23:59:59Z",
      "assignedTo": { "id": "uuid", "name": "John Member" },
      "createdBy": { "id": "uuid", "name": "Alice Admin" }
    }
  ],
  "total": 42,
  "limit": 10,
  "offset": 0
}
```

#### ➕ Create Task
```
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Implement API",
  "description": "Build user management API",
  "priority": "HIGH",
  "assignedToId": "user-uuid",
  "dueDate": "2024-03-01T23:59:59Z"
}

Response (201 Created):
{ "id": "uuid", "title": "Implement API", ... }
```

#### 🔍 Get Single Task
```
GET /api/tasks/:taskId
Authorization: Bearer <token>

Response (200 OK):
{ ... full task object ... }
```

#### ✏️ Update Task
```
PATCH /api/tasks/:taskId
Authorization: Bearer <token>

{
  "status": "DONE",
  "priority": "MEDIUM",
  "assignedToId": "user-uuid"
}

Response (200 OK):
{ ... updated task object ... }
```

#### 🗑️ Delete Task
```
DELETE /api/tasks/:taskId
Authorization: Bearer <token>

Response (204 No Content)
```

### User Management (Admin Only)

#### 👥 List Organization Users
```
GET /api/users?limit=50&offset=0
Authorization: Bearer <token>

Response (200 OK):
{
  "users": [
    {
      "id": "uuid",
      "name": "Alice Admin",
      "email": "admin@acme.com",
      "role": "ADMIN",
      "createdAt": "2024-01-01T00:00:00Z"
    },
    { ... }
  ]
}
```

#### ➕ Create User
```
POST /api/users
Authorization: Bearer <token> (ADMIN required)

{
  "name": "New Team Member",
  "email": "newmember@acme.com",
  "password": "TempPassword123!",
  "role": "MEMBER"
}

Response (201 Created):
{ "id": "uuid", "name": "New Team Member", ... }
```

#### 🔄 Update User Role
```
PATCH /api/users/:userId/role
Authorization: Bearer <token> (ADMIN required)

{
  "role": "ADMIN"
}

Response (200 OK):
{ ... user with updated role ... }
```

### Audit Logging (Admin Only)

#### 📋 List Audit Logs
```
GET /api/audit-logs?limit=50&offset=0
Authorization: Bearer <token> (ADMIN required)

Response (200 OK):
{
  "logs": [
    {
      "id": "uuid",
      "action": "TASK_UPDATED",
      "actorUser": { "name": "Alice Admin", ... },
      "oldData": { "status": "TODO" },
      "newData": { "status": "IN_PROGRESS" },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

#### 🎯 Get Task Audit Trail
```
GET /api/audit-logs/tasks/:taskId
Authorization: Bearer <token> (ADMIN required)

Response (200 OK):
{ "logs": [ ... all changes to this task ... ] }
```
---

## 🔐 Security & JWT

### Token Structure
```json
{
  "sub": "user-id",
  "organizationId": "org-id",
  "role": "ADMIN",
  "iat": 1234567890,
  "exp": 1234654290
}
```

### Security Features
- 🔒 **Password Hashing**: bcryptjs with 10 rounds
- ⏱️ **Token Expiration**: 24 hours (configurable)
- 🛡️ **CORS Protection**: Restricted to configured client URL
- 🔑 **JWT Verification**: On every protected route
- 📋 **Tenant Isolation**: organizationId in token and verified on every request
- ❌ **Error Security**: Safe error messages (no info leakage)

### Environment Variables

```bash
# Server/.env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/multi_tenant_db
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=24h
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Production Tips:
# 1. Use strong random JWT_SECRET (e.g., $(openssl rand -base64 32))
# 2. Set NODE_ENV=production
# 3. Use environment-specific DATABASE_URL
# 4. Enable HTTPS/TLS
# 5. Configure real CLIENT_URL domain
```

---

## 📁 Project Structure

```
Multi_tenant/
├── 🎨 client/                    # React + Vite Frontend
│   ├── src/
│   │   ├── api/                  # Axios API clients with JWT interceptor
│   │   ├── components/           # Reusable UI components
│   │   ├── features/             # Feature modules (auth, tasks, users, audit)
│   │   ├── layouts/              # MainLayout, Sidebar, Header
│   │   ├── routes/               # React Router configuration
│   │   ├── stores/               # Zustand state (auth, ui)
│   │   ├── styles/               # Global Tailwind CSS
│   │   └── App.jsx, main.jsx
│   ├── Dockerfile                # Multi-stage production build
│   ├── vite.config.js            # Vite configuration
│   └── package.json
│
├── 🔌 server/                    # Node.js + Express Backend
│   ├── src/
│   │   ├── config/               # Environment & app config
│   │   ├── controllers/          # Request handlers (route -> controller)
│   │   ├── middlewares/          # Auth, tenant, validation, error handling
│   │   ├── repositories/         # Data access layer (all queries scoped)
│   │   ├── routes/               # API route definitions
│   │   ├── services/             # Business logic & RBAC enforcement
│   │   ├── utils/                # Utilities (JWT, password hashing)
│   │   ├── validators/           # Zod validation schemas
│   │   ├── app.js                # Express app setup
│   │   └── server.js             # Server entry point
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema (4 models)
│   │   ├── migrations/           # Database migrations
│   │   └── seed.js               # Sample data seeding
│   ├── Dockerfile                # Node.js Alpine image
│   ├── .env.example              # Environment template
│   └── package.json
│
├── docker-compose.yaml           # 3-service orchestration (DB, backend, frontend)
├── REQUIREMENTS_CHECKLIST.md     # Feature completeness verification
├── README.md                     # This file
└── .gitignore

```

---

## 🛠️ Development Workflow

### Adding a New Feature

1. **Define the route** in `server/src/routes/`
2. **Create validation schema** in `server/src/validators/`
3. **Write controller** in `server/src/controllers/` (parses request)
4. **Implement service** in `server/src/services/` (business logic + RBAC)
5. **Use repository** in service (database queries scoped by organizationId)
6. **Write Prisma query** if needed in `server/src/repositories/`

### Audit Logging

Every significant mutation automatically creates audit entries:
```javascript
await AuditLogRepository.create({
  organizationId: req.user.organizationId,
  taskId: task.id,
  actorUserId: req.user.id,
  action: 'TASK_CREATED',
  entityType: 'Task',
  entityId: task.id,
  newData: { title, priority, assignedToId }
});
```

---

## 📚 Testing Credentials

| Organization | Email | Password | Role |
|---|---|---|---|
| **Acme Corp** | admin@acme.com | password123 | ADMIN ⭐ |
| | john@acme.com | password123 | MEMBER |
| | jane@acme.com | password123 | MEMBER |
| **TechStart** | admin@techstart.com | password123 | ADMIN ⭐ |
| | mike@techstart.com | password123 | MEMBER |

---

## 🚀 Deployment

### Production Checklist

- [ ] Update `JWT_SECRET` with strong random value
- [ ] Set `NODE_ENV=production`
- [ ] Update `DATABASE_URL` to managed PostgreSQL (AWS RDS, Google Cloud SQL, etc.)
- [ ] Configure real `CLIENT_URL` domain
- [ ] Enable HTTPS/TLS
- [ ] Setup database backups
- [ ] Configure logging/monitoring
- [ ] Add rate limiting middleware
- [ ] Enable CORS for specific domains only
- [ ] Use Docker secrets for sensitive data
- [ ] Setup CI/CD pipeline

### Using Docker in Production

```bash
# Build production images
docker-compose -f docker-compose.yaml build

# Push to registry (e.g., Docker Hub)
docker tag task-master-server:latest your-registry/task-master-server:latest
docker push your-registry/task-master-server:latest

# Deploy on Docker host / Kubernetes
docker-compose -f docker-compose.yaml up -d
```

---

## 📖 Development Workflow
```bash### Example Test Flow

```bash
# 1. Register new organization
POST http://localhost:5000/api/auth/register
{
  "email": "admin@example.com",
  "password": "password123",
  "name": "Admin User",
  "organizationName": "Test Org"
}

# 2. Login and get JWT token
POST http://localhost:5000/api/auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}
# Response: { user: {...}, token: "eyJhbGciOiJIUzI1NiIs..." }

# 3. Create task (use token in Authorization header)
POST http://localhost:5000/api/tasks
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
{
  "title": "Test Task",
  "description": "This is a test",
  "priority": "HIGH"
}

# 4. Get all tasks
GET http://localhost:5000/api/tasks
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Check what's using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Docker Issues
```bash
# Clean up all containers and volumes
docker-compose down -v

# Rebuild images
docker-compose build --no-cache

# Start fresh
docker-compose up
```

### Database Connection Error
```bash
# Verify PostgreSQL is running
docker ps | grep postgres

# Check connection string in .env
# Format: postgresql://user:password@host:5432/database_name
```

### JWT Token Issues
- Ensure `JWT_SECRET` is set in .env
- Verify token is passed in `Authorization: Bearer <token>` header
- Check token expiration with `jwt.io` decoder
- Ensure token contains correct organizationId

---

## ❓ FAQ

**Q: Can users join multiple organizations?**
A: Not in this MVP. Each user belongs to exactly one organization. Future version can support multi-org memberships.

**Q: How is tenant isolation enforced?**
A: At 3 levels:
1. Middleware: Verifies user's organizationId from JWT
2. Service: RBAC checks include organizationId filter
3. Repository: All queries include `where: { organizationId }`

**Q: Can users change their password?**
A: Not yet. This requires a profile/settings page. Admins can create users with temporary passwords.

**Q: How long do JWT tokens last?**
A: 24 hours by default (configurable via `JWT_EXPIRES_IN` env var). Users must login again after expiration.

**Q: What happens if organizationId is tampered with in JWT?**
A: JWT is cryptographically signed with `JWT_SECRET`. Any tampering invalidates the signature, and the token is rejected.

**Q: Can admins see other organizations' data?**
A: No. Admins are scoped to their organization. Cross-org access is impossible by design.

**Q: How do I backup/restore the database?**
A: 
```bash
# Backup
docker-compose exec postgres pg_dump -U postgres multi_tenant_db > backup.sql

# Restore
docker-compose exec -T postgres psql -U postgres < backup.sql
```

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Submit** a Pull Request

### Guidelines
- Follow existing code structure and patterns
- Add appropriate comments for complex logic
- Test your changes locally
- Update README if needed
- Keep commits atomic and descriptive

---

## 📋 Future Enhancements

- [ ] OAuth integration (Google, Facebook, GitHub)
- [ ] Real-time updates (WebSockets)
- [ ] User profile & password management
- [ ] Task comments & attachments
- [ ] Notifications & alerts
- [ ] Calendar view for tasks
- [ ] Advanced search & filtering
- [ ] Export to CSV/PDF
- [ ] Mobile app (React Native)
- [ ] Performance optimizations & caching
- [ ] Dark mode UI
- [ ] Internationalization (i18n)

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Prisma** for excellent ORM
- **Zod** for type-safe validation
- **React & Vite** for fast frontend development
- **Express.js** for solid backend framework
- **PostgreSQL** for reliable database

---

## 📞 Support

Have questions or found a bug? 

- **Issues**: [GitHub Issues](https://github.com/mahaashri30/Multi-tenant-task-management-system/issues)
- **Discussions**: [GitHub Discussions](https://github.com/mahaashri30/Multi-tenant-task-management-system/discussions)
- **Email**: [Contact](mailto:support@example.com)

---

<div align="center">

### ⭐ If you find this project helpful, please give it a star!

**Made with ❤️ for developers who care about architecture**

[Back to Top](#-task-master---multi-tenant-task-management-system)

</div>
