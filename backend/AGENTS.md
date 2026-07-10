You are an expert in TypeScript, NestJS, and backend development.

## Architecture
- **Monorepo** with 2 microservices: `apps/admin` (port 5000), `apps/student` (port 5001)
- **Database**: PostgreSQL via Prisma 7 ORM with Neon adapter
- **Auth**: Passport.js + JWT (HS256, 7d expiry) + bcrypt
- **Caching**: Redis 7.x via ioredis
- **WebSocket**: Socket.IO with Redis adapter
- **Config**: @nestjs/config (global, reads .env)

## Project Structure
- `apps/admin/src/` — Admin microservice entry point
- `apps/student/src/` — Student microservice entry point
- `libs/prisma/src/` — PrismaService (global singleton, Neon adapter)
- `libs/auth/src/` — Auth (Passport JWT strategy, guards, decorators, signup/signin)
- `libs/users/src/` — User CRUD
- `libs/courses/src/` — Course CRUD
- `libs/lessons/src/` — Lesson CRUD
- `libs/enrollments/src/` — Enrollment management
- `libs/progress/src/` — Progress tracking
- `libs/redis/src/` — Redis service (optional)
- `prisma/schema.prisma` — Database schema
- `prisma/config.ts` — Prisma 7 migration config

## Import Convention
Always use `@app/xxx` path aliases (defined in tsconfig.json paths).
- `@app/prisma` → `libs/prisma/src`
- `@app/auth` → `libs/auth/src`
- `@app/users` → `libs/users/src`
- etc.

## Auth
- Signup: POST /v1/auth/signup (email, password, optional metadata)
- Signin: POST /v1/auth/signin (email, password)
- Protected routes: use @UseGuards(JwtAuthGuard)
- Current user: @CurrentUser() decorator returns { id, email, role }
- Roles: @Roles('admin') decorator (set metadata, check in guard)

## Database Conventions
- Table names are snake_case (Prisma @map)
- Fields use camelCase in code, snake_case in DB
- IDs are UUIDs
- Timestamps: createdAt, updatedAt
