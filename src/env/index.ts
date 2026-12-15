import { z } from "zod"

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "")
}

const envSchema = z.object({
  VITE_API_BASE: z
    .string({ error: "VITE_API_BASE é obrigatória" })
    .trim()
    .min(1, "VITE_API_BASE é obrigatória")
    .refine(
      (value) => URL.canParse(value) || value.startsWith("/"),
      "VITE_API_BASE deve ser uma URL válida",
    )
    .transform(trimTrailingSlash),
  VITE_EVOLUTION_API_BASE: z
    .string({ error: "VITE_EVOLUTION_API_BASE é obrigatória" })
    .trim()
    .min(1, "VITE_EVOLUTION_API_BASE é obrigatória")
    .refine(
      (value) => URL.canParse(value),
      "VITE_EVOLUTION_API_BASE deve ser uma URL válida",
    ),
  VITE_EVOLUTION_API_KEY: z
    .string({ error: "VITE_EVOLUTION_API_KEY é obrigatória" })
    .trim()
    .min(1, "VITE_EVOLUTION_API_KEY é obrigatória"),
})

const _env = envSchema.safeParse({
  VITE_API_BASE: import.meta.env.VITE_API_BASE,
  VITE_EVOLUTION_API_BASE: import.meta.env.VITE_EVOLUTION_API_BASE,
  VITE_EVOLUTION_API_KEY: import.meta.env.VITE_EVOLUTION_API_KEY,
})

if (_env.success === false) {
  console.error("❌ Invalid environment variables", _env.error.format())

  throw new Error("Invalid environment variables")
}

export const env = _env.data
