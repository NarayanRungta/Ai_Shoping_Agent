import type {
  AgentInput,
  AgentPlan,
  PlanItem,
  Product,
  SwapSuggestion,
} from "./types";

const stopWords = new Set([
  "a",
  "an",
  "the",
  "with",
  "and",
  "or",
  "for",
  "to",
  "of",
  "on",
  "in",
  "my",
  "our",
  "we",
  "me",
  "i",
]);

const priorityWeights = {
  budget: { price: 4, health: 1, speed: 1, sustain: 1 },
  health: { price: 1, health: 4, speed: 1, sustain: 2 },
  speed: { price: 1, health: 1, speed: 4, sustain: 1 },
  sustainable: { price: 1, health: 2, speed: 1, sustain: 4 },
  balance: { price: 2, health: 2, speed: 2, sustain: 2 },
} as const;

const dietAliases: Record<string, string[]> = {
  vegan: ["vegan"],
  vegetarian: ["vegetarian"],
  "gluten-free": ["gluten-free"],
  keto: ["keto"],
  dairy: ["dairy"],
};

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !stopWords.has(word));
}

function normalizeList(values: string[]) {
  return values.map((value) => value.trim().toLowerCase()).filter(Boolean);
}

function hasDietMatch(product: Product, diet: string[]) {
  if (diet.length === 0) return true;
  const tags = new Set(product.dietTags.map((tag) => tag.toLowerCase()));
  return diet.every((rule) => {
    const aliases = dietAliases[rule] ?? [rule];
    return aliases.some((alias) => tags.has(alias));
  });
}

function hasAvoidMatch(product: Product, avoid: string[]) {
  if (avoid.length === 0) return false;
  const lowered = avoid.map((item) => item.toLowerCase());
  const haystack = [product.name, product.brand ?? "", product.category]
    .join(" ")
    .toLowerCase();
  const allergenSet = new Set(product.allergens.map((item) => item.toLowerCase()));
  return lowered.some(
    (rule) => haystack.includes(rule) || allergenSet.has(rule)
  );
}

function keywordScore(product: Product, keywords: string[]) {
  if (keywords.length === 0) return 0;
  const haystack = `${product.name} ${product.brand ?? ""} ${product.category} ${product.tags.join(
    " "
  )}`.toLowerCase();
  return keywords.reduce((score, word) => (haystack.includes(word) ? score + 2 : score), 0);
}

function healthScore(product: Product) {
  const base = 50 + product.sustainability * 0.2;
  const bonus = product.tags.includes("protein") ? 15 : 0;
  const fiber = product.tags.includes("fiber") ? 10 : 0;
  return base + bonus + fiber;
}

function speedScore(product: Product) {
  const prep = product.prepMinutes || 0;
  return Math.max(0, 100 - prep * 6);
}

function priceScore(product: Product) {
  return Math.max(0, 100 - product.priceCents / 10);
}

function sustainScore(product: Product) {
  return product.sustainability;
}

function scoreProduct(product: Product, keywords: string[], priority: AgentInput["priority"]) {
  const weights = priorityWeights[priority];
  const keywordBoost = keywordScore(product, keywords);
  const score =
    weights.price * priceScore(product) +
    weights.health * healthScore(product) +
    weights.speed * speedScore(product) +
    weights.sustain * sustainScore(product) +
    keywordBoost * 5;
  return score;
}

function reasonFor(product: Product, priority: AgentInput["priority"]) {
  const reasons: string[] = [];
  if (priority === "budget") reasons.push("Strong value per serving");
  if (priority === "health") reasons.push("High protein and fiber");
  if (priority === "speed") reasons.push("Quick prep time");
  if (priority === "sustainable") reasons.push("Low-impact sourcing");
  if (product.sustainability > 80) reasons.push("Top sustainability score");
  if (product.tags.includes("protein")) reasons.push("Protein boost");
  if (product.tags.includes("fiber")) reasons.push("Fiber rich");
  if (product.prepMinutes <= 8) reasons.push("Ready in under 10 minutes");
  return reasons.slice(0, 2).join(". ") || "Balanced pick for the mission";
}

function quantityFor(product: Product, servings: number, budgetCents: number) {
  if (servings <= 1) return 1;
  const base = Math.min(3, Math.max(1, Math.round(servings / 2)));
  if (product.priceCents * base > budgetCents * 0.4) return 1;
  return base;
}

export function buildPlan(input: AgentInput, products: Product[]): AgentPlan {
  const keywords = tokenize(input.mission);
  const diet = normalizeList(input.diet);
  const avoid = normalizeList(input.avoid);
  const pantry = normalizeList(input.pantry);
  const budgetCents = Math.max(0, Math.round(input.budget * 100));

  const filtered = products.filter(
    (product) =>
      product.inStock &&
      hasDietMatch(product, diet) &&
      !hasAvoidMatch(product, avoid)
  );

  const scored = filtered
    .map((product) => ({
      product,
      score: scoreProduct(product, keywords, input.priority),
    }))
    .sort((a, b) => b.score - a.score);

  const items: PlanItem[] = [];
  let totalCents = 0;

  for (const entry of scored) {
    if (items.length >= 7) break;
    const qty = quantityFor(entry.product, input.servings, budgetCents);
    const nextTotal = totalCents + entry.product.priceCents * qty;
    if (budgetCents > 0 && nextTotal > budgetCents * 1.05) continue;
    totalCents = nextTotal;
    items.push({
      productId: entry.product.id,
      name: entry.product.name,
      brand: entry.product.brand,
      category: entry.product.category,
      priceCents: entry.product.priceCents,
      quantity: qty,
      totalCents: entry.product.priceCents * qty,
      tags: entry.product.tags,
      reason: reasonFor(entry.product, input.priority),
    });
  }

  if (items.length < 4) {
    const fallback = products
      .filter((product) => product.inStock)
      .sort((a, b) => a.priceCents - b.priceCents)
      .slice(0, 4 - items.length);
    for (const product of fallback) {
      items.push({
        productId: product.id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        priceCents: product.priceCents,
        quantity: 1,
        totalCents: product.priceCents,
        tags: product.tags,
        reason: "Budget-friendly fallback",
      });
      totalCents += product.priceCents;
    }
  }

  const swaps: SwapSuggestion[] = [];
  const cheapOptions = products
    .filter((product) => product.inStock)
    .sort((a, b) => a.priceCents - b.priceCents)
    .slice(0, 3);

  for (const item of items.slice(0, 2)) {
    const cheaper = cheapOptions.find((option) => option.id !== item.productId);
    if (cheaper && cheaper.priceCents < item.priceCents) {
      swaps.push({
        fromId: item.productId,
        toId: cheaper.id,
        fromName: item.name,
        toName: cheaper.name,
        reason: `Save ${(item.priceCents - cheaper.priceCents) / 100} per unit`,
      });
    }
  }

  const path = [
    {
      title: "Signal scan",
      detail: `Detected ${keywords.length || 3} intent keywords and ${diet.length} diet filters.`,
    },
    {
      title: "Mission weighting",
      detail: `Prioritized ${input.priority} with ${input.servings} servings in mind.`,
    },
    {
      title: "Cart sculpting",
      detail: `Balanced pantry, produce, and protein for a cohesive plan.`,
    },
  ];

  const note =
    pantry.length > 0
      ? `Using pantry items: ${pantry.join(", ")}.`
      : "Add pantry staples if you want the agent to avoid duplicates.";

  return {
    mission: input.mission,
    budgetCents,
    totalCents,
    leftoverCents: Math.max(0, budgetCents - totalCents),
    currency: "USD",
    priority: input.priority,
    signals: {
      keywords,
      diet,
      avoid,
      pantry,
      servings: input.servings,
    },
    path,
    items,
    swaps,
    note,
  };
}
