import { isAdmin } from "@/lib/auth";
import { getClientPromise } from "@/lib/mongodb";
import { errorResponse, successResponse } from "@/lib/utils";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  if (!isAdmin(request)) {
    return errorResponse("Forbidden Request", 403);
  }

  try {
    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const auditLogs = await db
      .collection("audit_log")
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return successResponse({ auditLogs }, 200);
  } catch (error) {
    console.log("==> GET Audit Log Exception");
    console.log(error);
    return errorResponse("GET Audit Log Internal Error", 500);
  }
}