# Quitly Frontend

Frontend application for **Quitly**, a SaaS URL shortener built with React, TypeScript, Vite, Tailwind CSS, TanStack Query, React Hook Form, Zod, Axios, Sonner, and Radix UI primitives.

## Prerequisites

- Node.js 18+ and npm
- Quitly Spring Boot backend running at `http://localhost:8080`

## Environment

Create or verify `.env` in the project root:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_SHORT_DOMAIN=http://localhost:8080
```

`VITE_SHORT_DOMAIN` defaults to `VITE_API_BASE_URL` if omitted.

## Backend CORS Setup

Because authentication uses `withCredentials: true` (for the `refreshToken` `HttpOnly` cookie), configure Spring Boot CORS to allow your Vite origin (`http://localhost:5173`) with credentials enabled:

```java
registry.addMapping("/**")
    .allowedOrigins("http://localhost:5173")
    .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
    .allowedHeaders("*")
    .allowCredentials(true);
```

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Build & Verify

```bash
npx tsc -b --noEmit || npx tsc --noEmit
npm run lint
npm run build
```

## Project Structure

```text
src/
  api/               Typed Axios client, error normalizer, auth/links/user API modules
  components/
    layout/          MarketingNavbar, MarketingFooter, AppShell, Logo
    ui/              Restyled Radix/shadcn primitives (Button, Input, Dialog, Table, etc.)
  features/
    auth/            AuthProvider, ProtectedRoute/PublicOnlyRoute, AuthShell, PasswordInput
    links/           CreateLinkDialog, DeleteLinkDialog, LinksTable, TanStack Query hooks
    profile/         ChangePasswordForm, user profile query hook
  hooks/             Shared hooks (useCopy, useDocumentTitle)
  lib/               Env helpers, className utils, QueryClient
  pages/             Landing, Auth flows, Links dashboard, Profile, 404 & ErrorBoundary
  styles/            Design tokens (tokens.css) and Tailwind globals (globals.css)
```
