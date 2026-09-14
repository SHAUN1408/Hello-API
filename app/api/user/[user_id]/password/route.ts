import { isAdmin } from "@/lib/auth";
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/utils";
import bcrypt from "bcrypt";
import { ObjectId } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";

type RouteContext = {
  params: Promise<{
    user_id: string;
  }>;
};

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!isAdmin(request)) {
    return errorResponse("Forbidden Request", 403);
  }

  const { user_id } = await context.params;
  const { password } = await request.json();

  if (!password) {
    return errorResponse("Missing password", 400);
  }

  if (password.length < 6) {
    return errorResponse("Password must contain at least 6 characters", 400);
  }

  if (!ObjectId.isValid(user_id)) {
    return errorResponse("Invalid user ID", 400);
  }

  try {
    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const result = await db.collection("user").updateOne(
      {
        _id: new ObjectId(user_id),
        status: { $ne: "DELETED" },
      },
      {
        $set: {
          password: await bcrypt.hash(password, 12),
          passwordUpdatedAt: new Date(),
        },
      },
    );

    if (result.matchedCount === 0) {
      return errorResponse("User not found", 404);
    }

    return successResponse(
      { message: "Password changed successfully" },
      200,
    );
  } catch (error) {
    console.log("==> Change Password Exception");
    console.log(error);
    return errorResponse("Change Password Internal Error", 500);
  }
}