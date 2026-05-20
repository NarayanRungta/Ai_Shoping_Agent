import { sql } from "./db";
import { seedDatabase } from "./seed";
import type {
  AgentInput,
  AgentPlan,
  Product,
  ShoppingListDetail,
  ShoppingListSummary,
} from "./types";

const productRowMap = (row: {
  id: number;
  name: string;
  brand: string | null;
  category: string;
  price_cents: number;
  tags: string[];
  diet_tags: string[];
  allergens: string[];
  prep_minutes: number;
  sustainability: number;
  in_stock: boolean;
  description: string | null;
}): Product => ({
  id: row.id,
  name: row.name,
  brand: row.brand,
  category: row.category,
  priceCents: row.price_cents,
  tags: row.tags ?? [],
  dietTags: row.diet_tags ?? [],
  allergens: row.allergens ?? [],
  prepMinutes: row.prep_minutes,
  sustainability: row.sustainability,
  inStock: row.in_stock,
  description: row.description,
});

export async function getProducts() {
  await seedDatabase();
  const rows = await sql<{
    id: number;
    name: string;
    brand: string | null;
    category: string;
    price_cents: number;
    tags: string[];
    diet_tags: string[];
    allergens: string[];
    prep_minutes: number;
    sustainability: number;
    in_stock: boolean;
    description: string | null;
  }>`
    SELECT
      id,
      name,
      brand,
      category,
      price_cents,
      tags,
      diet_tags,
      allergens,
      prep_minutes,
      sustainability,
      in_stock,
      description
    FROM products
    ORDER BY sustainability DESC, price_cents ASC;
  `;
  return rows.map(productRowMap);
}

export async function saveShoppingList(
  plan: AgentPlan,
  input: AgentInput,
  title: string
) {
  const payload = JSON.stringify({ plan, input });
  const rows = await sql<{ id: string; created_at: string }>`
    INSERT INTO shopping_lists
      (title, mission, budget_cents, total_cents, priority, payload)
    VALUES
      (${title}, ${input.mission}, ${plan.budgetCents}, ${plan.totalCents}, ${plan.priority}, ${payload}::jsonb)
    RETURNING id, created_at;
  `;
  return rows[0];
}

export async function getRecentLists(limit = 5): Promise<ShoppingListSummary[]> {
  await seedDatabase();
  const rows = await sql<{
    id: string;
    title: string;
    budget_cents: number;
    total_cents: number;
    created_at: string;
    payload: unknown;
  }>`
    SELECT id,
      title,
      budget_cents,
      total_cents,
      created_at,
      payload
    FROM shopping_lists
    ORDER BY created_at DESC
    LIMIT ${limit};
  `;
  return rows.map((row) => {
    const payload =
      typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
    const itemCount = payload?.plan?.items?.length ?? 0;
    return {
      id: row.id,
      title: row.title,
      budgetCents: row.budget_cents,
      totalCents: row.total_cents,
      createdAt: new Date(row.created_at).toISOString(),
      itemCount,
    };
  });
}

export async function getShoppingList(id: string): Promise<ShoppingListDetail | null> {
  await seedDatabase();
  const rows = await sql<{
    id: string;
    title: string;
    mission: string;
    budget_cents: number;
    total_cents: number;
    created_at: string;
    payload: unknown;
  }>`
    SELECT id,
      title,
      mission,
      budget_cents,
      total_cents,
      created_at,
      payload
    FROM shopping_lists
    WHERE id = ${id};
  `;
  const row = rows[0];
  if (!row) return null;
  const payload =
    typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
  const plan = payload?.plan as AgentPlan | undefined;
  if (!plan) return null;
  return {
    id: row.id,
    title: row.title,
    mission: row.mission,
    budgetCents: row.budget_cents,
    totalCents: row.total_cents,
    createdAt: new Date(row.created_at).toISOString(),
    itemCount: plan.items.length,
    items: plan.items,
  };
}
