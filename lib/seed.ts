import { sql } from "./db";

export async function seedDatabase() {
  await sql`
    CREATE TABLE IF NOT EXISTS seed_state (
      id TEXT PRIMARY KEY,
      seeded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  const seeded = await sql`
    SELECT 1 FROM seed_state WHERE id = 'v1' LIMIT 1;
  `;
  if (seeded.length > 0) {
    return;
  }

  await sql`CREATE EXTENSION IF NOT EXISTS "pgcrypto";`;

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      brand TEXT,
      category TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      tags TEXT[] NOT NULL DEFAULT '{}',
      diet_tags TEXT[] NOT NULL DEFAULT '{}',
      allergens TEXT[] NOT NULL DEFAULT '{}',
      prep_minutes INTEGER NOT NULL DEFAULT 0,
      sustainability INTEGER NOT NULL DEFAULT 50,
      in_stock BOOLEAN NOT NULL DEFAULT TRUE,
      description TEXT
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS shopping_lists (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title TEXT NOT NULL,
      mission TEXT NOT NULL,
      budget_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      priority TEXT NOT NULL,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;

  const existing = await sql`SELECT COUNT(*)::int AS count FROM products`;
  if (existing[0]?.count && existing[0].count > 0) {
    return;
  }

  await sql`
    INSERT INTO products
      (name, brand, category, price_cents, tags, diet_tags, allergens, prep_minutes, sustainability, in_stock, description)
    VALUES
      ('Golden Millet Bowl Mix', 'Verdant', 'Pantry', 680, ARRAY['grain','fiber'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 15, 84, true, 'Warm millet mix with toasted seeds and citrus oil.'),
      ('Lemon Herb Chickpeas', 'Harbor', 'Pantry', 420, ARRAY['protein','fiber'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 5, 78, true, 'Bright chickpeas with herb dressing.'),
      ('Miso Broth Concentrate', 'Koyo', 'Pantry', 560, ARRAY['umami'], ARRAY['vegan'], ARRAY['soy'], 8, 72, true, 'Fast savory base for bowls and soups.'),
      ('Midnight Oats', 'Northwind', 'Breakfast', 520, ARRAY['breakfast','energy'], ARRAY['vegetarian'], ARRAY['gluten'], 4, 66, true, 'Toasted oats with date dust.'),
      ('Cloud Yogurt', 'Ridge', 'Dairy', 390, ARRAY['protein','calcium'], ARRAY['vegetarian'], ARRAY['dairy'], 0, 62, true, 'Thick yogurt with tangy finish.'),
      ('Citrus Crunch Granola', 'Fable', 'Breakfast', 640, ARRAY['breakfast','snack'], ARRAY['vegetarian'], ARRAY['nuts','gluten'], 0, 55, true, 'Bright granola with citrus peel.'),
      ('Saffron Tomato Simmer', 'Arvo', 'Pantry', 720, ARRAY['sauce'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 12, 70, true, 'Slow-simmer tomato base with saffron.'),
      ('Olive Oil Flatbread', 'Drift', 'Bakery', 380, ARRAY['bread'], ARRAY['vegan'], ARRAY['gluten'], 0, 48, true, 'Stone-baked flatbread with olive oil.'),
      ('Garden Greens Trio', 'Fieldroom', 'Produce', 540, ARRAY['fresh','salad'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 0, 92, true, 'Arugula, spinach, and baby kale mix.'),
      ('Smoky Tempeh Strips', 'Lumen', 'Protein', 860, ARRAY['protein'], ARRAY['vegan'], ARRAY['soy'], 6, 76, true, 'Smoky tempeh for bowls and wraps.'),
      ('Sesame Citrus Dressing', 'Fable', 'Pantry', 460, ARRAY['sauce','salad'], ARRAY['vegan','gluten-free'], ARRAY['sesame'], 0, 58, true, 'Bright sesame vinaigrette.'),
      ('Wild Herb Rice', 'Verdant', 'Pantry', 590, ARRAY['grain'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 18, 80, true, 'Herbed rice blend with forest herbs.'),
      ('Solar Roasted Almonds', 'Helio', 'Snacks', 730, ARRAY['snack','protein'], ARRAY['vegan','gluten-free'], ARRAY['nuts'], 0, 88, true, 'Slow-roasted almonds with sea salt.'),
      ('Maple Root Veg Mix', 'Fieldroom', 'Frozen', 760, ARRAY['veggies'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 12, 74, true, 'Roast-ready root vegetables.'),
      ('Coconut Lime Soup Kit', 'Arvo', 'Pantry', 820, ARRAY['soup'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 10, 79, true, 'Creamy soup kit with coconut and lime.'),
      ('Stonefruit Spark', 'Ridge', 'Beverage', 410, ARRAY['drink'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 0, 64, true, 'Lightly sparkling stonefruit drink.'),
      ('Night Market Noodles', 'Koyo', 'Pantry', 690, ARRAY['noodles'], ARRAY['vegan'], ARRAY['gluten'], 7, 60, true, 'Chewy noodles with garlic notes.'),
      ('Copper Lentil Pack', 'Harbor', 'Pantry', 520, ARRAY['protein','fiber'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 14, 86, true, 'Quick lentils for bowls and soups.'),
      ('Rainy Day Tea', 'Helio', 'Beverage', 360, ARRAY['drink'], ARRAY['vegan','gluten-free'], ARRAY[]::text[], 0, 71, true, 'Herbal tea with citrus peel.'),
      ('Ginger Citrus Tofu', 'Lumen', 'Protein', 810, ARRAY['protein'], ARRAY['vegan','gluten-free'], ARRAY['soy'], 8, 73, true, 'Tofu with ginger citrus glaze.')
    ;
  `;

  await sql`INSERT INTO seed_state (id) VALUES ('v1') ON CONFLICT DO NOTHING;`;
}
