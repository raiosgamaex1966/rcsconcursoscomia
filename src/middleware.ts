import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

const PUBLIC_PAGES = new Set(["/", "/vendas", "/login", "/icon", "/opengraph-image", "/twitter-image"]);
const PUBLIC_API_PREFIXES = ["/api/health", "/api/auth/login", "/api/auth/logout"];
const STUDENT_ALLOWED_PAGES = new Set(["/treino", "/banco"]);

function isStudentAllowedApi(pathname: string, method: string): boolean {
  if (pathname === "/api/auth/me") return true;
  if (method === "GET" && (pathname === "/api/questoes" || pathname.startsWith("/api/export"))) {
    return true;
  }
  return false;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/vendas") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (pathname === "/login") {
    if (session) {
      const destino = session.role === "aluno" ? "/treino" : "/painel";
      return NextResponse.redirect(new URL(destino, req.url));
    }
    return NextResponse.next();
  }

  if (PUBLIC_PAGES.has(pathname)) {
    return NextResponse.next();
  }

  if (PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  if (!session) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "Acesso não autorizado. Faça login primeiro." },
        { status: 401 },
      );
    }

    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.role === "aluno") {
    if (pathname.startsWith("/api/")) {
      if (!isStudentAllowedApi(pathname, req.method)) {
        return NextResponse.json(
          { error: "Permissão restrita ao administrador." },
          { status: 403 },
        );
      }
      return NextResponse.next();
    }

    if (!STUDENT_ALLOWED_PAGES.has(pathname)) {
      return NextResponse.redirect(new URL("/treino", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
