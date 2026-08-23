import { NextResponse } from "next/server";

import { SessionUser } from "@/lib/types";

type LoginRequest = {
  identifier?: string;
  email?: string;
  password?: string;
};

type BackendAuthResponse = {
  token: {
    access_token: string;
  };
  user: {
    email: string;
    full_name: string;
  };
};

type LoginResponse = Pick<SessionUser, "token" | "email" | "name">;

function normalize(value: string | undefined): string {
  return (value || "").trim().toLowerCase();
}

function usernameFromEmail(email: string): string {
  return normalize(email).split("@", 1)[0] || "";
}

export async function POST(request: Request) {
  const body = (await request.json()) as LoginRequest;
  const identifier = normalize(body.identifier || body.email);
  const password = body.password || "";

  const apiBase = (process.env.INTERNAL_AUTH_API_BASE || process.env.NEXT_PUBLIC_API_BASE || "").trim();

  if (!apiBase) {
    return NextResponse.json(
      { message: "Authentication API base is not configured." },
      { status: 500 }
    );
  }

  try {
    const backendResponse = await fetch(`${apiBase}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        identifier,
        password
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(3500)
    });

    if (!backendResponse.ok) {
      const data = (await backendResponse.json().catch(() => ({}))) as { detail?: string; message?: string };
      return NextResponse.json(
        { message: data.detail || data.message || "Invalid credentials." },
        { status: backendResponse.status }
      );
    }

    const backendAuth = (await backendResponse.json()) as BackendAuthResponse;

    const payload: LoginResponse = {
      token: backendAuth.token.access_token,
      email: backendAuth.user.email,
      name: backendAuth.user.full_name
    };

    return NextResponse.json(payload);
  } catch {
    return NextResponse.json(
      { message: "Authentication service is unavailable right now." },
      { status: 503 }
    );
  }
}
