import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { errorResponse } from "@/lib/utils";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASS = process.env.ADMIN_PASS;

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return errorResponse("Missing email or password", 400);
    }

    if (!JWT_SECRET) {
      return errorResponse("JWT secret is not configured", 500);
    }

    let user;

    if (email === ADMIN_USER && password === ADMIN_PASS) {
      user = {
        id: "-1",
        _id: "-1",
        email,
        username: "admin",
        role: "admin",
      };
    } else {
      const client = await getClientPromise();
      const db = client.db(process.env.DB_NAME);

      const databaseUser = await db.collection("user").findOne({
        $or: [
          { email },
          { username: email },
        ],
        status: "ACTIVE",
      });

      if (!databaseUser) {
        return errorResponse("Invalid email or password", 401);
      }

      const passwordMatches = await bcrypt.compare(
        password,
        databaseUser.password,
      );

      if (!passwordMatches) {
        return errorResponse("Invalid email or password", 401);
      }

      user = {
        id: databaseUser._id.toString(),
        _id: databaseUser._id.toString(),
        email: databaseUser.email,
        username: databaseUser.username,
        role: "user",
      };
    }

    const token = jwt.sign(user, JWT_SECRET, {
      expiresIn: "1d",
    });

    const response = NextResponse.json(
      {
        message: "Login successful",
        user,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.log("==> Login Exception");
    console.log(error);
    return errorResponse("Login Internal Error", 500);
  }
}