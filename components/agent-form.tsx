"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { AgentPlan, AgentPriority } from "@/lib/types";
import { formatMoney } from "@/lib/format";

type AgentFormProps = {
  quickMissions: string[];
};

const priorities: { value: AgentPriority; label: string; detail: string }[] = [
  {
    value: "balance",
    label: "Balance",
    detail: "Keep cost, health, and prep time in harmony.",
  },
  {
    value: "budget",
    label: "Budget",
    detail: "Stretch every dollar with value picks.",
  },
  {
    value: "health",
    label: "Health",
    detail: "Lean toward protein, fiber, and freshness.",
  },
  {
    value: "speed",
    label: "Speed",
    detail: "Prioritize quick-prep ingredients.",
  },
  {
    value: "sustainable",
    label: "Sustainable",
    detail: "Maximize low-impact sourcing.",
  },
];

export default function AgentForm({ quickMissions }: AgentFormProps) {
  const router = useRouter();
  const [mission, setMission] = useState(quickMissions[0] ?? "");
  const [budget, setBudget] = useState(65);
  const [priority, setPriority] = useState<AgentPriority>("balance");
  const [diet, setDiet] = useState("vegan, gluten-free");
  const [avoid, setAvoid] = useState("nuts");
  const [pantry, setPantry] = useState("olive oil, sea salt");
  const [servings, setServings] = useState(3);
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  const [listId, setListId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const budgetDisplay = useMemo(() => formatMoney(budget * 100), [budget]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setPlan(null);
    setListId(null);

    const formData = new FormData();
    formData.set("mission", mission);
    formData.set("budget", String(budget));
    formData.set("priority", priority);
    formData.set("diet", diet);
    formData.set("avoid", avoid);
    formData.set("pantry", pantry);
    formData.set("servings", String(servings));

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError("Agent failed to build a plan. Try adjusting your mission.");
        setLoading(false);
        return;
      }
      setPlan(data.plan as AgentPlan);
      if (data.listId) {
        setListId(data.listId as string);
      }
      if (data.listId) {
        router.prefetch(`/list/${data.listId}`);
      }
    } catch (err) {
      console.error(err);
      setError("Network error. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr]">
      <form
        onSubmit={handleSubmit}
        className="glass relative overflow-hidden rounded-[var(--radius-xl)] p-8 text-white"
      >
        <div className="absolute -right-20 top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,#72f2c1,transparent_65%)] opacity-60 blur-2xl" />
        <div className="absolute -left-24 bottom-0 h-44 w-44 rounded-full bg-[radial-gradient(circle,#6aa9ff,transparent_70%)] opacity-50 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Mission control
            </p>
            <h3 className="display text-3xl">Design the basket</h3>
          </div>
          <div className="chip-dark">Live AI</div>
        </div>

        <div className="mt-6 grid gap-4">
          <label className="grid gap-2 text-sm">
            Mission
            <textarea
              value={mission}
              onChange={(event) => setMission(event.target.value)}
              rows={3}
              className="input-dark"
              placeholder="Describe the mood, flavor, and number of meals"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm">
              Budget ({budgetDisplay})
              <input
                type="range"
                min={20}
                max={200}
                step={5}
                value={budget}
                onChange={(event) => setBudget(Number(event.target.value))}
                className="accent-[var(--color-aurora)]"
              />
              <div className="progress-track">
                <div
                  className="progress-bar"
                  style={{ width: `${Math.min(100, (budget / 200) * 100)}%` }}
                />
              </div>
            </label>
            <label className="grid gap-2 text-sm">
              Servings
              <input
                type="number"
                min={1}
                max={12}
                value={servings}
                onChange={(event) => setServings(Number(event.target.value))}
                className="input-dark"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm">
              Diet
              <input
                value={diet}
                onChange={(event) => setDiet(event.target.value)}
                className="input-dark"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Avoid
              <input
                value={avoid}
                onChange={(event) => setAvoid(event.target.value)}
                className="input-dark"
              />
            </label>
            <label className="grid gap-2 text-sm">
              Pantry
              <input
                value={pantry}
                onChange={(event) => setPantry(event.target.value)}
                className="input-dark"
              />
            </label>
          </div>

          <div className="grid gap-3">
            <p className="text-xs uppercase tracking-[0.3em] text-white/60">
              Priority
            </p>
            <div className="grid gap-3 md:grid-cols-5">
              {priorities.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  onClick={() => setPriority(option.value)}
                  className={`rounded-2xl border px-3 py-3 text-left text-xs transition ${
                    priority === option.value
                      ? "border-[var(--color-aurora)] bg-white/10 text-white"
                      : "border-white/10 bg-white/5 text-white/70"
                  }`}
                >
                  <p className="text-sm font-semibold">{option.label}</p>
                  <p className="mt-1 text-[11px] text-white/60">{option.detail}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-[var(--color-aurora)] px-6 py-3 text-sm font-semibold text-[var(--color-graphite)] transition hover:translate-y-[-1px] disabled:opacity-60"
          >
            {loading ? "Building basket..." : "Generate basket"}
          </button>
          <div className="flex flex-wrap gap-2 text-xs text-white/70">
            {quickMissions.map((quick) => (
              <button
                key={quick}
                type="button"
                onClick={() => setMission(quick)}
                className="chip-dark"
              >
                {quick.slice(0, 22)}
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <p className="mt-4 text-sm text-rose-200">{error}</p>
        ) : null}
      </form>

      <div className="surface rounded-[var(--radius-xl)] p-8 text-[var(--color-graphite)]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-ember)]">
              Orbit Trace
            </p>
            <h3 className="display text-2xl">Agent output</h3>
          </div>
          <span className="chip">{plan ? "Ready" : "Idle"}</span>
        </div>

        {!plan ? (
          <div className="mt-6 grid gap-4 text-sm text-[var(--color-graphite)]">
            <p>
              Run the agent to see a ranked basket, reasoning, and swap options
              generated in real-time.
            </p>
            <div className="surface-muted rounded-2xl px-4 py-3 text-[var(--color-graphite)] opacity-80">
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-sky)]">
                Tip
              </p>
              <p className="mt-2 text-sm text-[var(--color-graphite)] opacity-70">
                Mention flavors, timing, or mood to get a more intentional basket.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-6">
            <div className="surface-muted grid gap-3 rounded-2xl p-4 text-[var(--color-graphite)] opacity-90">
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-sky)]">
                Mission summary
              </p>
              <p className="text-sm text-[var(--color-graphite)]">
                {plan.mission}
              </p>
              <div className="flex flex-wrap gap-3 text-xs text-[var(--color-graphite)] opacity-60">
                <span>Budget {formatMoney(plan.budgetCents)}</span>
                <span>Total {formatMoney(plan.totalCents)}</span>
                <span>Left {formatMoney(plan.leftoverCents)}</span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-bar"
                  style={{
                    width: `${Math.min(
                      100,
                      (plan.totalCents / Math.max(plan.budgetCents, 1)) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>

            {listId ? (
              <Link
                href={`/list/${listId}`}
                className="chip"
              >
                Open saved list
              </Link>
            ) : null}

            <div className="grid gap-3">
              {plan.items.map((item) => (
                <div
                  key={item.productId}
                  className="surface-muted rounded-2xl px-4 py-3 transition hover:-translate-y-1"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-graphite)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--color-graphite)]">
                        {item.brand ?? "House select"} - {item.category}
                      </p>
                    </div>
                    <div className="text-right text-xs text-[var(--color-graphite)]">
                      <p>Qty {item.quantity}</p>
                      <p className="text-sm font-semibold text-[var(--color-graphite)]">
                        {formatMoney(item.totalCents)}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-[var(--color-ember)]">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>

            <div className="surface-muted rounded-2xl p-4 text-sm text-[var(--color-graphite)] opacity-90">
              <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-sky)]">
                Orbit path
              </p>
              <div className="mt-3 grid gap-2">
                {plan.path.map((step) => (
                  <div key={step.title} className="rounded-xl bg-white/70 p-3">
                    <p className="text-sm font-semibold text-[var(--color-graphite)]">
                      {step.title}
                    </p>
                    <p className="text-xs text-[var(--color-graphite)] opacity-60">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {plan.swaps.length > 0 ? (
              <div className="surface-muted rounded-2xl p-4">
                <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-ember)]">
                  Swap ideas
                </p>
                <div className="mt-3 grid gap-2 text-xs text-[var(--color-graphite)] opacity-60">
                  {plan.swaps.map((swap) => (
                    <p key={swap.fromId}>
                      Swap {swap.fromName} {"->"} {swap.toName} ({swap.reason})
                    </p>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
