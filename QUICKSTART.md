# Quick Start Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ (for local development without Docker)
- Docker and Docker Compose (optional, for containerized setup)

## Option 1: Docker Compose (Easiest)

This is the recommended way to get the project running quickly with all services containerized.

### Steps

1. **Navigate to project root:**
   ```bash
   cd Multi_tenant
   ```

2. **Start all services:**
   ```bash
   docker-compose up
   ```
   
   This will:
   - Start PostgreSQL database
   - Start Express backend on port 5000
   - Start React frontend on port 5173
   - Run database migrations automatically

3. **Wait for services to be ready** (~30-60 seconds)
   - Look for "Server running on http://localhost:5000"
   - Look for "VITE v5.0.8 ready in XXX ms"

4. **Access the application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000/api

5. **Create a test account:**
   - Click "Sign up"
   - Enter email, password (min 8 chars), name, and organization name
   - You'll be logged in as an ADMIN of your new organization

6. **Stop services:**
   ```bash
   docker-compose down
   ```

---

## Option 2: Local Development Setup

This option runs the services locally for development.

### Backend Setup

1. **Navigate to server directory:**
   ```bash
   cd server
   ```

2. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Ensure PostgreSQL is running** and update `.env` if needed:
   ```
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/multi_tenant_db
   ```

4. **Install dependencies:**
   ```bash
   npm install
   ```

5. **Create database:**
   ```bash
   createdb multi_tenant_db
   ```

6. **Run migrations:**
   ```bash
   npm run migrate
   ```

7. **(Optional) Seed sample data:**
   ```bash
   npm run seed
   ```

8. **Start development server:**
   ```bash
   npm run dev
   ```
   
   Server will run on http://localhost:5000

### Frontend Setup

1. **In a new terminal, navigate to client:**
   ```bash
   cd client
   ```

2. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```

3. **Install dependencies:**
   ```bash
   npm install
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```
   
   Frontend will run on http://localhost:5173

5. **Access the application:**
   - Open http://localhost:5173 in your browser

---

## First Time Setup - Creating an Account

1. Go to http://localhost:5173/register
2. Fill in the registration form:
   - **Email**: your-email@example.com
   - **Password**: min 8 characters (e.g., "password123")
   - **Name**: Your Name
   - **Organization**: Your Company Name
3. Click "Sign up"
4. You'll be automatically logged in and redirected to the dashboard

**Note:** The first user of an organization is automatically made an ADMIN.

---

## Test Credentials (if using seeded data)

### Organization: Acme Corporation
- **Admin**: admin@acme.com / password123
- **Member**: john@acme.com / password123
- **Member**: jane@acme.com / password123

### Organization: TechStart Inc
- **Admin**: admin@techstart.com / password123
- **Member**: mike@techstart.com / password123

To use seeded data, first run the seed script:
```bash
npm run seed  # from server directory
```

---

## Testing the Application

### As an Admin

1. Log in with an admin account
2. Navigate to "Tasks" - create/edit/delete any task
3. Go to "Users" - view and change user roles
4. Go to "Audit Logs" - see all actions performed in your organization

### As a Member

1. Log in with a member account
2. Navigate to "Tasks":
   - Create new tasks
   - Edit/delete your own tasks only
   - View all tasks in your organization
3. You won't see the "Users" or "Audit Logs" menu items (admin only)

### Multi-Tenant Isolation

1. Open two browser windows/tabs
2. Log in to each with different organizations
3. Create a task in organization A
4. Switch to organization B
5. Verify you cannot see tasks from organization A (data isolation works!)

---

## Common Issues & Solutions

### "Cannot find module" or dependency errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Database connection error
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env matches your setup
- For Docker, the database automatically starts

### Port already in use
- Backend default: 5000
- Frontend default: 5173
- PostgreSQL default: 5432

Update ports in `.env` or `vite.config.js` if needed.

### CORS errors
- Ensure CLIENT_URL in backend .env matches your frontend URL
- Default: `http://localhost:5173` for development

---

## Useful Commands

### Backend
```bash
# Development with hot reload
npm run dev

# Run production server
npm start

# Database migrations
npm run migrate          # Interactive migration
npm run migrate:prod     # Deploy migrations (production)

# Seed sample data
npm run seed

# View database GUI
npm run prisma:studio
```

### Frontend
```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker
```bash
# Start all services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Remove volumes (database data)
docker-compose down -v

# Rebuild images
docker-compose build
```

---

## Project Structure Overview

- **`/server`** - Express.js backend
  - `src/controllers/` - Request handlers
  - `src/services/` - Business logic & RBAC
  - `src/repositories/` - Database queries
  - `src/middlewares/` - Auth, validation, error handling
  - `src/routes/` - API endpoints
  - `prisma/schema.prisma` - Database schema

- **`/client`** - React frontend
  - `src/features/` - Feature modules (auth, tasks, users, audit)
  - `src/components/` - Reusable components
  - `src/stores/` - Zustand state management
  - `src/api/` - API client

---

## Next Steps

1. ✅ Get the application running (follow above)
2. 📚 Read [README.md](README.md) for architecture details
3. 🔍 Explore the API endpoints (see API Documentation in README)
4. 💻 Start building features!

---

## Support

For issues or questions, check:
1. README.md - Architecture and API documentation
2. `.env.example` files for configuration options
3. Docker Compose logs: `docker-compose logs -f`
4. Browser console for frontend errors
5. Terminal output for backend errors

Happy coding! 🚀
