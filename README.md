# URL Shortener

A modern URL shortener built with Next.js, TypeScript, and Tailwind CSS. Features anonymous link creation, user accounts with dashboards, and an admin panel.

## Features

### Anonymous Users
- Create short links without registration
- Random 6-character Base62 short code generation
- Copy generated link
- Redirect via shortened URL

### Registered Users
- Up to 50 links per account
- Custom aliases (3–30 chars, alphanumeric + hyphens/underscores)
- Edit and delete links
- View click count per link
- Personal dashboard with search, sort, and copy
- Profile management (change username, email, password)
- Logout from all devices

### Admin Panel
- Overview dashboard with platform statistics
- User management (view, search, filter, promote/demote admins, delete)
- Link management (view all links, search, filter, delete any link)
- Server-side admin permission checks on all routes

### Security
- JWT-based authentication with HTTP-only cookies
- Password hashing with bcrypt (12 rounds)
- Rate limiting (30 requests/minute per IP)
- Security headers (Helmet-equivalent via proxy)
- Parameterized queries via Prisma
- Input validation with Zod
- Token versioning for session invalidation

## Tech Stack

| Technology | Description |
|---|---|
| **Next.js 16** | App Router, Turbopack, React 19 |
| **TypeScript** | Full type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **shadcn/ui** | UI component library |
| **Framer Motion** | Animations and transitions |
| **Prisma** | ORM with PostgreSQL adapter |
| **PostgreSQL** | Database |
| **Jose** | JWT signing and verification |
| **bcryptjs** | Password hashing |
| **Zod** | Schema validation |
| **Lucide React** | Icons |

## Project Structure

```
src/
  app/
    page.tsx               # Landing page
    layout.tsx             # Root layout
    not-found.tsx          # 404 page
    [shortCode]/route.ts   # Redirect handler
    (auth)/
      login/page.tsx       # Login page
      register/page.tsx    # Register page
    (dashboard)/
      dashboard/
        page.tsx           # Dashboard (link list)
        new/page.tsx       # Create link
        edit/[id]/page.tsx # Edit link
    admin/
      page.tsx             # Admin dashboard (stats)
      users/page.tsx       # User management
      users/[id]/page.tsx  # User profile
      links/page.tsx       # Link management
    profile/
      page.tsx             # User profile settings
    api/
      auth/*               # Auth API routes
      links/*              # Links CRUD API
      admin/*              # Admin API routes
      profile/*            # Profile management API
  components/
    ui/                    # shadcn/ui components
    navbar.tsx             # Navigation bar
    app-sidebar.tsx        # Admin sidebar
    theme-provider.tsx     # Dark mode provider
    theme-toggle.tsx       # Dark mode toggle
    fade-in.tsx            # Animation wrapper
    stagger.tsx            # Stagger animation
    page-transition.tsx    # Page transition
    stat-card.tsx          # Admin stat card
  lib/
    prisma.ts              # Prisma client
    auth.ts                # JWT, cookies, password helpers
    admin.ts               # Admin permission check
    validation.ts          # Zod schemas
    base62.ts              # Short code generator
    utils.ts               # Utility functions
  types/
    index.ts               # TypeScript types
prisma/
  schema.prisma            # Database schema
  migrations/              # Prisma migrations
proxy.ts                   # Rate limiting & security headers
```

## Getting Started

### Prerequisites

- Node.js 20.9+
- PostgreSQL 14+
- npm

### 1. Clone and install

```bash
git clone <repo-url>
cd urlshortener
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your database credentials and a secure JWT secret:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/urlshortener?schema=public"
JWT_SECRET="generate-a-random-64-character-hex-string"
```

### 3. Set up the database

```bash
npx prisma migrate dev --name init
```

This creates the database tables and generates the Prisma client.

### 4. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Make an admin user (optional)

After registering a user, promote them to admin via the database:

```sql
UPDATE "User" SET "isAdmin" = true WHERE "email" = 'admin@example.com';
```

## Production Build

```bash
npm run build
npm start
```

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret key for JWT signing (min 32 chars) |

## Database Migrations

After modifying the Prisma schema, create and apply a migration:

```bash
npx prisma migrate dev --name describe_your_changes
```

In production:

```bash
npx prisma migrate deploy
```

## License

MIT
