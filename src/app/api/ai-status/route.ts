export const dynamic = "force-dynamic";

export async function GET() {
  const hasGeminiEnv = Boolean(
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim(),
  );
  const hasOpenAiEnv = Boolean(process.env.OPENAI_API_KEY?.trim());
  const hasOpenRouterEnv = Boolean(process.env.OPENROUTER_API_KEY?.trim());
  const hasGroqEnv = Boolean(process.env.GROQ_API_KEY?.trim());
  const hasDeepInfraEnv = Boolean(process.env.DEEPINFRA_API_KEY?.trim());

  let activeDefaultProvider: "openai" | "openrouter" | "groq" | "deepinfra" | "gemini" | "none" =
    "none";
  if (hasOpenAiEnv) activeDefaultProvider = "openai";
  else if (hasOpenRouterEnv) activeDefaultProvider = "openrouter";
  else if (hasGroqEnv) activeDefaultProvider = "groq";
  else if (hasDeepInfraEnv) activeDefaultProvider = "deepinfra";
  else if (hasGeminiEnv) activeDefaultProvider = "gemini";

  return Response.json({
    hasGeminiEnv,
    hasOpenAiEnv,
    hasOpenRouterEnv,
    hasGroqEnv,
    hasDeepInfraEnv,
    activeDefaultProvider,
    defaultModels: {
      openai: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      openrouter: process.env.OPENROUTER_MODEL?.trim() || "google/gemini-2.5-flash",
      groq: process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile",
      deepinfra: process.env.DEEPINFRA_MODEL?.trim() || "meta-llama/Llama-3.3-70B-Instruct",
      gemini: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
    },
  });
}
