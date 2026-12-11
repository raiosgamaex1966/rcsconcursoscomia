import { restaurarSeed } from "@/lib/seed";

export async function POST() {
  const total = await restaurarSeed();
  return Response.json({ ok: true, total });
}