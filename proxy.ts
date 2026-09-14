import { NextResponse, type NextRequest } from "next/server";
import { verifyJWT } from "./lib/auth";
import corsHeaders from "./lib/cors";
import {
  X_HEADER_USER_EMAIL,
  X_HEADER_USER_ID,
  X_HEADER_USER_NAME,
} from "./lib/constant";

type AuthUser = {
  id: string;
  email: string;
  username: string;
};

export function proxy(request: NextRequest) {
  // Allow browser CORS checks to continue.
  if (request.method === "OPTIONS") {
    return NextResponse.next();
  }

  const user = verifyJWT(request) as AuthUser | null;

  if (!user) {
    return NextResponse.json(
      { message: "Unauthorized Request" },
      {
        status: 401,
        headers: corsHeaders,
      },
    );
  }

  const requestHeaders = new Headers(request.headers);

  requestHeaders.set(X_HEADER_USER_ID, String(user.id));
  requestHeaders.set(X_HEADER_USER_EMAIL, user.email);
  requestHeaders.set(X_HEADER_USER_NAME, user.username);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
    matcher: [
        "/api/item/:path*",
        "/api/user/:path*",
        "/api/audit/:path*",
      ],
};