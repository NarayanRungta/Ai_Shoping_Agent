import { z } from "zod";

export const agentInputSchema = z.object({
  mission: z.string().min(6, "Tell the agent what to shop for."),
  budget: z.coerce.number().min(5).max(500),
  priority: z.enum(["balance", "budget", "health", "speed", "sustainable"]),
  diet: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean)
        : []
    ),
  avoid: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean)
        : []
    ),
  pantry: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean)
        : []
    ),
  servings: z.coerce.number().min(1).max(12),
});

export type AgentInputParsed = z.infer<typeof agentInputSchema>;
