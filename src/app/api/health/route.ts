import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database error";
    const cause = (error as { cause?: { message?: string; code?: string } })?.cause;
    return Response.json(
      { ok: false, error: message, cause: cause?.message, code: cause?.code },
      { status: 500 },
    );
  }
}
