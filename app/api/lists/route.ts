import { getRecentLists } from "@/lib/data";

export async function GET() {
  const lists = await getRecentLists();
  return Response.json({ ok: true, lists });
}
