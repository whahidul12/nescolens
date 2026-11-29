# NESCO Lens - Architecture Documentation

## Implementation Status

### Completed
- ✅ Feature-based folder structure
- ✅ TypeScript strict mode with `noUncheckedIndexedAccess`
- ✅ Zod schemas for all external data
- ✅ Type-safe NESCO client with CookieJar session management
- ✅ i18n context with English & Bangla translations
- ✅ Theme provider (light/dark mode)
- ✅ Meter management (save/switch/persist)
- ✅ Checking log persistence
- ✅ TanStack Query hooks with proper v5 patterns
- ✅ Basic UI components (BalanceCard, CustomerInfoCard, MeterInput)

### In Progress - Server Function Architecture
**Issue**: TanStack Start v1.169's import protection prevents `createServerFn` from `@tanstack/react-start/server` being imported in files that are transitively imported by client code.

**Current Error**: When hooks import server functions, the build fails because hooks are imported by components, which are imported by routes, creating a client-side import chain.

**Solution Options**:
1. **API Routes (Recommended for MVP)**: Create `/api` routes and use standard `fetch()` from client
2. **Route Loaders**: Use `createFileRoute().loader()` with server functions
3. **Mock Data First**: Build UI/UX with mock data, wire real API later

### Next Steps
1. Create mock data providers for rapid UI development
2. Build out all chart components (Recharts)
3. Implement responsive layout (mobile/tablet/desktop)
4. Wire up real NESCO API via API routes or refactored server functions

## Architecture Decisions

### Server-Client Boundary
- **Server**: NESCO client, CookieJar, Cheerio parsing (`/features/nesco/server/`)
- **API Layer**: TanStack Start server functions or API routes
- **Client**: React components, TanStack Query, UI state

### Data Flow
```
NESCO Portal → Server Client (w/ CookieJar) → Zod Validation → Server Functions → TanStack Query → React Components
```

### File Naming Conventions
- `.server.ts` - Server-only code (never bundled to client)
- `.functions.ts` - TanStack Start server functions (RPC boundary)
- `.tsx` / `.ts` - Isomorphic or client code

## Dependencies
- `zod` v4.6.7 - Runtime validation
- `recharts` v3.11.2 - Chart library
- `cheerio` v1.2.0 - Server HTML parsing
- `tough-cookie` v6.1.0 + `fetch-cookie` v3.2.0 - Session management
- `date-fns` v4.4.0 - Date formatting
- `@tanstack/react-query` v5.108.4
- `@tanstack/react-start` v1.169.7
- Tailwind CSS v4.1.18 with OKLCH variables
