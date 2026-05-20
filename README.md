# Orbit Cart - AI Shopping Agent

End-to-end Next.js + Tailwind CSS shopping agent powered by Neon.

## What it does
- Accepts a shopping mission, budget, dietary filters, and pantry context.
- Builds a curated basket with reasons, swaps, and an explainable path.
- Stores each mission and basket in Neon for retrieval.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Add your Neon connection string:

Create a `.env.local` file with:

```
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
```

3. Run the app:

```bash
npm run dev
```

4. Optional seed endpoint:

```bash
curl -X POST http://localhost:3000/api/seed
```

## Architecture
- `lib/agent.ts`: decision engine that ranks products and creates the plan.
- `lib/data.ts`: Neon queries and list persistence.
- `lib/seed.ts`: schema + sample product seed data.
- `app/api/*`: route handlers for agent, lists, and seed.

## Notes
- The UI is intentionally non-chat, focused on mission design and traceability.
- Lists are saved for later viewing at `/list/[id]`.
