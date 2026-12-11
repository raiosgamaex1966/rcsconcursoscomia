import { NextRequest, NextResponse } from "next/server";
import {
  authenticateCredentials,
  createSessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string; password?: string };
    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Informe seu e-mail e senha." },
        { status: 400 },
      );
    }

    const user = authenticateCredentials(email, password);
    if (!user) {
      return NextResponse.json(
        { error: "E-mail ou senha inválidos." },
        { status: 401 },
      );
    }

    const token = await createSessionToken(user.email, user.role);
    const redirectTo = user.role === "aluno" ? "/treino" : "/painel";
    const res = NextResponse.json({ ok: true, role: user.role, redirectTo });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Não foi possível processar o login." },
      { status: 400 },
    );
  }
}
