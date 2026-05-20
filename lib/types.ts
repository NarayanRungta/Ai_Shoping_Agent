export type Product = {
  id: number;
  name: string;
  brand: string | null;
  category: string;
  priceCents: number;
  tags: string[];
  dietTags: string[];
  allergens: string[];
  prepMinutes: number;
  sustainability: number;
  inStock: boolean;
  description: string | null;
};

export type AgentPriority =
  | "balance"
  | "budget"
  | "health"
  | "speed"
  | "sustainable";

export type AgentInput = {
  mission: string;
  budget: number;
  priority: AgentPriority;
  diet: string[];
  avoid: string[];
  servings: number;
  pantry: string[];
};

export type PlanItem = {
  productId: number;
  name: string;
  brand: string | null;
  category: string;
  priceCents: number;
  quantity: number;
  totalCents: number;
  tags: string[];
  reason: string;
};

export type SwapSuggestion = {
  fromId: number;
  toId: number;
  fromName: string;
  toName: string;
  reason: string;
};

export type AgentPlan = {
  mission: string;
  budgetCents: number;
  totalCents: number;
  leftoverCents: number;
  currency: string;
  priority: AgentPriority;
  signals: {
    keywords: string[];
    diet: string[];
    avoid: string[];
    pantry: string[];
    servings: number;
  };
  path: { title: string; detail: string }[];
  items: PlanItem[];
  swaps: SwapSuggestion[];
  note: string;
};

export type ShoppingListSummary = {
  id: string;
  title: string;
  budgetCents: number;
  totalCents: number;
  createdAt: string;
  itemCount: number;
};

export type ShoppingListDetail = ShoppingListSummary & {
  mission: string;
  items: PlanItem[];
};
