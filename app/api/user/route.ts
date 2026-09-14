import { isAdmin } from "@/lib/auth";
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/utils";
import bcrypt from "bcrypt";
import { NextResponse, type NextRequest } from "next/server";

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return errorResponse("Forbidden Request", 403);
  }

  const pageParameter = request.nextUrl.searchParams.get("page") || "1";
  const page = Math.max(Number(pageParameter) || 1, 1);
  const size = 10;

  try {
    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const users = await db
      .collection("user")
      .find(
        { status: { $ne: "DELETED" } },
        { projection: { password: 0 } },
      )
      .skip((page - 1) * size)
      .limit(size)
      .toArray();

    return successResponse({ users, page, size }, 200);
  } catch (error) {
    console.log("==> GET User Exception");
    console.log(error);
    return errorResponse("GET User Internal Error", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) {
    return errorResponse("Forbidden Request", 403);
  }

  const data = await request.json();

  if (!data.username || !data.email || !data.password) {
    return errorResponse("Missing username, email or password", 400);
  }

  if (data.password.length < 6) {
    return errorResponse("Password must contain at least 6 characters", 400);
  }

  try {
    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const duplicateUser = await db.collection("user").findOne({
      $or: [
        { username: data.username },
        { email: data.email },
      ],
    });

    if (duplicateUser) {
      return errorResponse("Username or email already exists", 409);
    }

    const result = await db.collection("user").insertOne({
      username: data.username,
      email: data.email,
      firstname: data.firstname || "",
      lastname: data.lastname || "",
      password: await bcrypt.hash(data.password, 12),
      status: "ACTIVE",
      createdAt: new Date(),
    });

    return successResponse({ id: result.insertedId }, 201);
  } catch (error) {
    console.log("==> POST User Exception");
    console.log(error);
    return errorResponse("POST User Internal Error", 500);
  }
}