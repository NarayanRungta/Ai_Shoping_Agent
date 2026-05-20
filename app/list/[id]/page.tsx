import Link from "next/link";
import { getShoppingList } from "@/lib/data";
import { formatMoney } from "@/lib/format";

export default async function ListPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const list = await getShoppingList(id);

  if (!list) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-4xl px-6 py-24">
          <Link href="/" className="text-sm text-slate-400">
            {"<-"} Back to agent
          </Link>
          <h1 className="mt-6 text-3xl font-semibold">List not found</h1>
          <p className="mt-3 text-slate-400">
            This shopping list was not found or has expired.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-night)] text-slate-100">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <Link href="/" className="text-sm text-slate-400">
          {"<-"} Back to agent
        </Link>
        <div className="mt-8 rounded-3xl border border-white/10 bg-slate-900/80 p-8 shadow-2xl">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-emerald-300/80">
                Saved Mission
              </p>
              <h1 className="mt-3 text-3xl font-semibold text-white">{list.title}</h1>
              <p className="mt-2 text-slate-300">{list.mission}</p>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-4 text-right">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-200/70">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold text-emerald-100">
                {formatMoney(list.totalCents)}
              </p>
              <p className="mt-1 text-sm text-emerald-200/80">
                Budget {formatMoney(list.budgetCents)}
              </p>
            </div>
          </div>
          <div className="mt-8 grid gap-4">
            {list.items.map((item) => (
              <div
                key={item.productId}
                className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/40 px-6 py-4 transition hover:-translate-y-1 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <p className="text-lg font-semibold text-white">{item.name}</p>
                  <p className="text-sm text-slate-400">
                    {item.brand ?? "House select"} - {item.category}
                  </p>
                  <p className="mt-2 text-xs text-emerald-300/80">{item.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-400">Qty {item.quantity}</p>
                  <p className="text-lg font-semibold text-white">
                    {formatMoney(item.totalCents)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
