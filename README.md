# Multi-Tenant Task Manager

A full-stack multi-tenant task management application demonstrating enterprise-grade backend design with strict RBAC and tenant isolation.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router, Axios, Zustand
- **Backend**: Node.js, Express, Prisma ORM, PostgreSQL, JWT
- **DevOps**: Docker, Docker Compose
- **Architecture**: Modular monolith with clear separation of concerns

## Key Features

- ✅ Multi-tenant architecture with shared database and tenant discrimination
- ✅ Role-Based Access Control (RBAC) with ADMIN and MEMBER roles
- ✅ JWT authentication with organization-scoped tokens
- ✅ Comprehensive audit logging for all mutations
- ✅ Task CRUD with organization isolation
- ✅ User management with role assignment (admin only)
- ✅ Responsive React dashboard with filters and pagination
- ✅ Complete Docker containerization

## Architecture

### Backend Layering

```
Route → Validation Middleware → Auth Middleware → Controller → Service → Repository → Prisma/Postgres
```

**Key Principles:**
- Every tenant-scoped query includes `organizationId`
- Services enforce RBAC rules before mutations
- Audit logs capture all meaningful changes
- Middleware handles auth, validation, and error handling

### Database

Single PostgreSQL database with organization discriminator columns:
- `Organization` - tenant container
- `User` - scoped to organization with role
- `Task` - scoped to organization with creator/assignee
- `AuditLog` - tracks all mutations with old/new data

### Frontend Architecture

Feature-based module structure:
- `features/auth` - Login, register, auth state
- `features/tasks` - Task CRUD, table, filters
- `features/users` - User management (admin only)
- `features/audit` - Audit log viewer (admin only)
- `features/dashboard` - Organization dashboard

## Project Structure

```
multi-tenant-task-manager/
├── client/
│   ├── src/
│   │   ├── api/           # Axios API clients
│   │   ├── components/    # Reusable components
│   │   ├── features/      # Feature modules
│   │   ├── hooks/         # Custom hooks
│   │   ├── layouts/       # Layout components
│   │   ├── routes/        # React Router config
│   │   ├── stores/        # Zustand state
│   │   ├── styles/        # Tailwind CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/        # Environment config
│   │   ├── controllers/   # Request handlers
│   │   ├── middlewares/   # Express middlewares
│   │   ├── repositories/  # Data access layer
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   ├── utils/         # Utility functions
│   │   ├── validators/    # Zod schemas
│   │   ├── app.js         # Express app setup
│   │   └── server.js      # Entry point
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
├── docker-compose.yaml
└── README.md
```

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone and navigate to the project
cd Multi_tenant

# Start all services
docker-compose up

# In another terminal, run migrations
docker-compose exec server npx prisma migrate dev

# Access the app
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

### Option 2: Local Development

#### Backend Setup

```bash
cd server

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Create PostgreSQL database
createdb multi_tenant_db

# Run migrations
npx prisma migrate dev

# Start development server
npm run dev
```

#### Frontend Setup

```bash
cd client

# Install dependencies
npm install

# Start development server
npm run dev
```

## API Documentation

### Authentication

**POST /api/auth/register**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe",
  "organizationName": "Acme Inc"
}
```

**POST /api/auth/login**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**GET /api/auth/me** (requires auth)

### Tasks

**GET /api/tasks** - List tasks (with filters)
- Query params: `status`, `priority`, `assignedToId`, `search`, `limit`, `offset`

**POST /api/tasks** - Create task (auth required)
```json
{
  "title": "Task title",
  "description": "Description",
  "priority": "MEDIUM",
  "assignedToId": "user-id"
}
```

**GET /api/tasks/:id** - Get single task

**PATCH /api/tasks/:id** - Update task (creator or admin only)

**DELETE /api/tasks/:id** - Delete task (creator or admin only)

### Users

**GET /api/users** - List organization users (auth required)

**POST /api/users** - Create user (admin only)

**PATCH /api/users/:id/role** - Update user role (admin only)
```json
{
  "role": "ADMIN"
}
```

### Audit Logs

**GET /api/audit-logs** - List audit logs (admin only)

**GET /api/audit-logs/tasks/:taskId** - Get task audit logs (admin only)

## RBAC Matrix

| Action | Admin | Member |
|--------|-------|--------|
| View org users | ✅ | ❌ |
| Create task | ✅ | ✅ |
| View all org tasks | ✅ | ✅ |
| Edit any task | ✅ | Own only |
| Delete task | ✅ | Own only |
| Change user role | ✅ | ❌ |
| View audit logs | ✅ | ❌ |

## Multi-Tenancy Strategy

**Shared Database, Shared Schema with Tenant Discriminator:**

1. Every tenant-owned table has an `organizationId` column
2. All reads/writes are filtered by `organizationId` in the service layer
3. Middleware (`attachTenantContext`) ensures tenant context on protected routes
4. Database queries never omit the `organizationId` filter

**Example Safe Query:**
```javascript
// ✅ SAFE - includes organizationId
const task = await prisma.task.findFirst({
  where: { id: taskId, organizationId: req.user.organizationId }
});

// ❌ UNSAFE - missing organizationId check
const task = await prisma.task.findUnique({ where: { id: taskId } });
```

## JWT Token Structure

```json
{
  "sub": "user-id",
  "organizationId": "org-id",
  "role": "ADMIN",
  "iat": 1234567890,
  "exp": 1234654290
}
```

## Development Workflow

1. **Create/modify a route** in `src/routes/`
2. **Add validation schema** in `src/validators/`
3. **Implement controller** in `src/controllers/` (parses request)
4. **Write service logic** in `src/services/` (RBAC, business rules)
5. **Use repository** in service for database queries (tenant-scoped)
6. **Create Prisma queries** in `src/repositories/`

## Audit Logging

Every significant mutation creates an audit log entry:

```json
{
  "organizationId": "org-id",
  "taskId": "task-id",
  "actorUserId": "user-id",
  "action": "TASK_UPDATED",
  "entityType": "Task",
  "entityId": "task-id",
  "oldData": { "status": "TODO" },
  "newData": { "status": "IN_PROGRESS" },
  "createdAt": "2024-01-15T10:30:00Z"
}
```

**Supported Actions:**
- `TASK_CREATED`, `TASK_UPDATED`, `TASK_DELETED`, `TASK_ASSIGNED`, `TASK_STATUS_CHANGED`
- `USER_CREATED`, `USER_ROLE_CHANGED`
- `LOGIN_SUCCESS`

## Security Considerations

- Passwords are hashed with bcryptjs (10 rounds)
- JWT tokens expire after 24 hours (configurable)
- All protected routes require valid JWT
- Role checks happen before any database operation
- Tenant isolation enforced at middleware and service level
- CORS restricted to client URL
- Error messages don't leak sensitive information

## Testing

```bash
# Register a new account
POST http://localhost:5000/api/auth/register
{
  "email": "admin@example.com",
  "password": "password123",
  "name": "Admin User",
  "organizationName": "Test Org"
}

# Login and use token
POST http://localhost:5000/api/auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}

# Use returned token in Authorization header:
# Authorization: Bearer <token>
```

## Environment Variables

### Server (.env)
```
DATABASE_URL=postgresql://user:password@localhost:5432/db
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Client (vite.config.js)
- API proxy configured to `http://localhost:5000`

## Deployment Notes

- Update `JWT_SECRET` with a strong random value
- Use environment-specific database URLs
- Enable HTTPS in production
- Set `NODE_ENV=production`
- Configure real `CLIENT_URL` domain
- Use managed PostgreSQL (AWS RDS, Google Cloud SQL, etc.)
- Consider adding refresh token rotation for long-lived sessions

## MVP Scope

This version intentionally excludes:
- Multiple org memberships per user
- Custom permission builder
- WebSockets/real-time features
- Comments or file attachments
- Notifications
- Calendar integration
- Google OAuth (can be added later)

The goal is a stable, well-architected MVP that correctly demonstrates multi-tenancy and RBAC rather than feature overload.

## License

MIT
