# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Whop NextJS application template that provides a complete foundation for building Whop apps. The project consists of:
- **Frontend**: Next.js 15 app with TypeScript, React 19, TanStack Query, and Tailwind CSS (v4) with Frosted UI
- **Backend API**: Bun-based Hono server with SQLite database using Drizzle ORM
- **Whop Integration**: Built using @whop/react and @whop/api SDKs for authentication and access control

# Useful Documentation to refer to

- Observation: If you have context7 tools available, please use them and search for "Whop" to get the latest docs for Whop or use the llms.txt https://docs.whop.com/llms.txt
- 	Frosted UI are on context7, make sure to research frosted ui components and  frosted ui icons using it. 
- Frosted UI Storybook https://storybook.whop.dev/ 


## Key Commands

### Frontend (Main App)
```bash
# Install dependencies
pnpm install

# Run development server with Whop proxy
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

### Backend Server
```bash
# Navigate to server directory
cd server

# Install dependencies (use Bun as per Cursor rules)
bun install

# Run development server with hot reload
bun run dev

# Run production server
bun run start

# Database commands
bun run db:migrate  # Run migrations
bun run db:push     # Push schema changes
bun run db:studio   # Open Drizzle Studio
```

### Code Quality
- **Linting**: Uses Biome for formatting and linting with tab indentation and double quotes
- **TypeScript**: Strict mode enabled with ES2017 target

## Architecture

### Application Structure
The app follows a multi-tenant experience-based architecture where:
- Each "experience" represents a unique instance/organization  
- Users can have different access levels: `admin` or `member`
- Admins have access to the admin dashboard, members see the member interface
- Template includes placeholder content ready for customization

### Key Routes
- `/` - Landing page with setup instructions
- `/discover` - Discovery page template for showcasing your app
- `/experiences/[experienceId]` - Main experience router that redirects based on access level
- `/experiences/[experienceId]/admin` - Admin dashboard placeholder
- `/experiences/[experienceId]/member` - Member interface placeholder
- `/experiences/[experienceId]/onboarding` - Onboarding flow with paywall integration

### API Endpoints (Backend Server on port 8787)

**Reusable Whop Integration Endpoints:**
- `POST /api/companies/:companyId/premium` - Update company premium status (webhook)
- `GET /api/companies/:companyId/premium` - Get company premium status  
- `POST /api/experiences/:experienceId/link-company` - Link experience to company
- `GET /api/experiences/:experienceId/premium-access/:userId` - Check user premium access
- `GET /api/experiences/:experienceId/users/:userId/settings` - Get user settings
- `PATCH /api/experiences/:experienceId/users/:userId/settings` - Update user settings

**Template Placeholders:**
- Add your custom app endpoints in the marked sections in `server/index.ts`

### Database Schema

**Reusable Whop Tables:**
- **userSettings**: Track onboarding and user preferences per experience
- **companies**: Company premium status and subscription data
- **experiences**: Link experiences to companies with cached data

**Template Placeholders:**
- Add your custom app tables in the marked sections in `server/schema.ts`

### Authentication & Access Control
- Uses Whop SDK for user authentication via JWT tokens in headers
- Access levels determined by `whopSdk.access.checkIfUserHasAccessToExperience()`
- Full paywall integration for admin access using access passes (already implemented)
- Webhook handling for payment events at `/api/webhooks` (already implemented)
- Premium status checking and company linking (already implemented)

## Environment Variables
Required variables (create `.env.local` from `.env.development`):
- `WHOP_API_KEY` - App API key from Whop dashboard
- `NEXT_PUBLIC_WHOP_APP_ID` - App ID from Whop dashboard
- `NEXT_PUBLIC_WHOP_AGENT_USER_ID` - Agent user ID for API requests
- `NEXT_PUBLIC_WHOP_COMPANY_ID` - Company ID for API requests
- `WHOP_WEBHOOK_SECRET` - Secret for validating webhooks

## Development Setup
1. Create a Whop App in the developer dashboard
2. Set Base URL, App path (`/experiences/[experienceId]`), and Discover path (`/discover`)
3. Copy environment variables to `.env.local`
4. Install the app in a Whop organization
5. Run `pnpm dev` and select localhost in the translucent settings icon

## Important Notes
- The frontend uses a Whop proxy for local development (`whop-proxy` command)
- Backend server defaults to Bun runtime (see server/.cursor/rules/)
- All API responses use JSON format with CORS enabled
- All timestamps stored as Unix milliseconds for consistency
- The checkout API endpoint (`/api/checkout`) creates Whop checkout sessions (already implemented)
- Template includes placeholder admin/member interfaces ready for customization

## Template Usage Instructions

### Getting Started with This Template

1. **Replace placeholder content** in admin and member views:
   - Edit `app/experiences/[experienceId]/admin/AdminDashboard.tsx` for admin interface
   - Edit `app/experiences/[experienceId]/member/MemberFormClient.tsx` for member interface

2. **Add your database schema** in `server/schema.ts`:
   - Define your app-specific tables in the marked sections
   - Export them in the schema object

3. **Add your API endpoints** in `server/index.ts`:
   - Create your custom endpoints in the marked sections
   - Use the existing Whop integration patterns as examples

4. **Customize the discover page** at `app/discover/page.tsx`:
   - Replace placeholder success stories with real testimonials
   - Add your actual Whop community links with referral codes

5. **Update branding and content**:
   - Replace "App Template" references with your app name
   - Customize the main landing page at `app/page.tsx`
   - Update styling and theme as needed

### What's Already Built For You

- Complete Whop authentication and authorization
- Admin/Member access control with paywall support
- Company premium status management
- Experience-to-company linking
- User settings and onboarding tracking
- Checkout and webhook handling
- Responsive UI with Frosted UI components
- TypeScript configuration
- Database setup with Drizzle ORM
- <Text> in Frosted UI does not auto add line breaks, you must add it a line break manually or add as="p" or as="div"
- Some frosted UI icons don't exist, you can use radix ui icons instead if need be.