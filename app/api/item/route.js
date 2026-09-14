import { recordItemAudit } from "@/lib/audit";
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import {
  errorResponse,
  printExceptionLog,
  successResponse,
} from "@/lib/utils";
import { NextResponse } from "next/server";

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function GET(request) {
  try {
    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const itemList = await db
      .collection("item")
      .find({ status: { $ne: "DELETED" } })
      .toArray();

    await recordItemAudit(db, request, "VIEW_ITEMS", null);

    return successResponse({ itemList }, 200);
  } catch (error) {
    printExceptionLog("GET Items", error);
    return errorResponse("GET Item Internal Error", 500);
  }
}

export async function POST(request) {
  try {
    const data = await request.json();

    if (!data.name || !data.category || !data.price || !data.amount) {
      return errorResponse("Missing item data", 400);
    }

    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const insertResult = await db.collection("item").insertOne({
      name: data.name,
      category: data.category,
      price: data.price,
      amount: data.amount,
      status: "ACTIVE",
    });

    await recordItemAudit(
      db,
      request,
      "CREATE_ITEM",
      insertResult.insertedId.toString(),
      {
        name: data.name,
        category: data.category,
      },
    );

    return successResponse(
      {
        id: insertResult.insertedId,
      },
      201,
    );
  } catch (error) {
    printExceptionLog("POST Items", error);
    return errorResponse("POST Item Internal Error", 500);
  }
}