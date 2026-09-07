import corsHeaders from "@/lib/cors";
import { errorResponse } from "@/lib/utils";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_USER = process.env.ADMIN_USER || "admin@example.com";
const ADMIN_PASS = process.env.ADMIN_PASS || "password123";

// Handle CORS Preflight OPTIONS Request
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Handle Login POST Request
export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Missing email or password" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!JWT_SECRET) {
      return NextResponse.json(
        { message: "JWT secret is not configured" },
        { status: 500, headers: corsHeaders }
      );
    }

    // Authenticate credentials
    if (email !== ADMIN_USER || password !== ADMIN_PASS) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401, headers: corsHeaders }
      );
    }

    // Generate JWT token
    const token = jwt.sign({ email, role: "admin" }, JWT_SECRET, {
      expiresIn: "1d",
    });

    // Create success response
    const response = NextResponse.json(
      { message: "Login successful", user: { email, role: "admin" } },
      { status: 200, headers: corsHeaders }
    );

    // Set httpOnly cookie
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 86400, // 1 day
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}