import { buildPlan } from "@/lib/agent";
import { getProducts, saveShoppingList } from "@/lib/data";
import { agentInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const formData = await request.formData();
  const parsed = agentInputSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return Response.json(
      { ok: false, errors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const products = await getProducts();
  const plan = buildPlan(input, products);
  const title = `${input.mission.slice(0, 48)}${input.mission.length > 48 ? "..." : ""}`;
  const saved = await saveShoppingList(plan, input, title);

  return Response.json({ ok: true, plan, listId: saved.id });
}
