import AgentForm from "@/components/agent-form";
import Link from "next/link";
import { getRecentLists } from "@/lib/data";
import { formatMoney, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const quickMissions = [
  "Three workday lunches with bright citrus and high protein.",
  "Plant-forward pantry restock for quick dinners under $40.",
  "Weekend brunch board with a balance of sweet + savory bites.",
];

export default async function Home() {
  const recent = await getRecentLists();
  const avgTotal =
    recent.length > 0
      ? Math.round(
          recent.reduce((sum, list) => sum + list.totalCents, 0) / recent.length
        )
      : 0;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[var(--color-ivory)] text-[var(--color-ink)]">
      <div className="mesh" />
      <div className="grid-overlay" />
      <div className="pointer-events-none absolute -left-24 top-36 h-72 w-72 rounded-full bg-[radial-gradient(circle,#ffd6a3,transparent_70%)] blur-2xl" />
      <div className="pointer-events-none absolute right-[-120px] top-20 h-80 w-80 rounded-full bg-[radial-gradient(circle,#b7d8ff,transparent_65%)] blur-3xl" />
      <div className="pointer-events-none absolute left-[50%] top-[22%] h-[420px] w-[420px] -translate-x-1/2 rounded-full border border-black/5" />

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-6 pt-10">
        <div className="flex items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="orbit-ring float h-12 w-12" />
            <div className="orbit-ring float-slow inset-[-10px] h-16 w-16" />
            <div className="absolute inset-2 rounded-full bg-[var(--color-graphite)]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.45em] text-[var(--color-sky)]">
              Orbit Cart
            </p>
            <h1 className="display text-2xl text-[var(--color-graphite)]">
              AI Shopping Agent
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Link
            href="#mission"
            className="rounded-full bg-[var(--color-graphite)] px-5 py-2 text-white"
          >
            Launch mission
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 pb-24 pt-14">
        <section className="grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
          <div className="flex flex-col gap-6">
            <p className="text-xs uppercase tracking-[0.38em] text-[var(--color-ember)]">
              Signal-driven baskets
            </p>
            <h2 className="display text-4xl leading-tight text-[var(--color-graphite)] lg:text-5xl">
              The shopping agent that curates by mission, not catalog.
            </h2>
            <p className="max-w-xl text-lg text-[var(--color-graphite)] opacity-70">
              Orbit Cart blends your budget, dietary intent, and pantry context into
              a single guided basket. Every pick includes the reason it belongs in
              the mission and swap paths to keep you in control.
            </p>
            <div className="flex flex-wrap gap-3">
              {quickMissions.map((mission) => (
                <span key={mission} className="chip">
                  {mission}
                </span>
              ))}
            </div>
            <div className="surface rounded-[var(--radius-xl)] p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-sky)]">
                    Live readiness
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-[var(--color-graphite)]">
                    {recent.length > 0 ? formatNumber(recent.length) : "0"} missions
                  </p>
                  <p className="text-sm text-[var(--color-graphite)] opacity-60">
                    {recent.length > 0
                      ? `Avg basket ${formatMoney(avgTotal)}`
                      : "Seed a mission to start learning"}
                  </p>
                </div>
                <div className="rounded-full border border-[var(--color-graphite)] border-opacity-10 bg-[var(--color-mist)] px-4 py-3 text-xs text-[var(--color-graphite)]">
                  Path ready
                </div>
              </div>
              <div className="mt-4 grid gap-3 text-sm text-[var(--color-graphite)] opacity-70">
                <div className="flex items-center justify-between gap-4">
                  <span>Mission graph intensity</span>
                  <span className="text-xs">82%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-bar" style={{ width: "82%" }} />
                </div>
                <div className="grid gap-2">
                  <p>- Mission graph: intent {"->"} basket {"->"} swap scenario</p>
                  <p>- Neon-backed memory for saved lists</p>
                  <p>- Explainable agent picks with pantry context</p>
                </div>
              </div>
            </div>
          </div>
          <div className="glass reveal rounded-[var(--radius-xl)] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-ember)]">
                  Unique layer
                </p>
                <h3 className="display text-2xl text-white">Orbit Trace</h3>
              </div>
              <span className="chip-dark">01</span>
            </div>
            <p className="mt-4 text-sm text-white/70">
              Instead of a chatbot, Orbit Trace visualizes the decisions behind
              every pick: ingredient clusters, constraints, and budget tension.
            </p>
            <div className="mt-6 grid gap-4">
              {[
                "Intent resonance for flavor direction",
                "Sustainability scoring baked into ranking",
                "Swap routing to prevent over-budget carts",
              ].map((item, index) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/80"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-6 grid gap-3">
              <div className="flex items-center justify-between text-xs text-white/60">
                <span>Decision confidence</span>
                <span>96%</span>
              </div>
              <div className="progress-track">
                <div className="progress-bar" style={{ width: "96%" }} />
              </div>
            </div>
          </div>
        </section>

        <section id="mission" className="reveal">
          <AgentForm quickMissions={quickMissions} />
        </section>

        <section className="grid gap-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-sky)]">
                Recent missions
              </p>
              <h3 className="display text-2xl text-[var(--color-graphite)]">
                Saved shopping lists
              </h3>
            </div>
            <span className="chip">{recent.length} stored</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {recent.length === 0 ? (
              <div className="surface-muted rounded-[var(--radius-xl)] p-6 text-sm text-[var(--color-graphite)] opacity-70">
                No missions saved yet. Launch the agent to create your first
                Orbit Cart.
              </div>
            ) : (
              recent.map((list) => (
                <Link
                  key={list.id}
                  href={`/list/${list.id}`}
                  className="group surface-muted rounded-[var(--radius-xl)] p-6 transition hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-ember)]">
                      Mission
                    </p>
                    <span className="text-xs text-[var(--color-graphite)] opacity-60">
                      {list.itemCount} items
                    </span>
                  </div>
                  <h4 className="mt-3 text-lg font-semibold text-[var(--color-graphite)]">
                    {list.title}
                  </h4>
                  <p className="mt-2 text-sm text-[var(--color-graphite)] opacity-60">
                    Budget {formatMoney(list.budgetCents)} - Total
                    {" "}
                    {formatMoney(list.totalCents)}
                  </p>
                  <p className="mt-4 text-xs text-[var(--color-sky)]">
                    View saved list {"->"}
                  </p>
                </Link>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
