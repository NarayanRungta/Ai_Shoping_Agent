import { getShoppingList } from "@/lib/data";

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const list = await getShoppingList(id);
  if (!list) {
    return Response.json({ ok: false }, { status: 404 });
  }
  return Response.json({ ok: true, list });
}
