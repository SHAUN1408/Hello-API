import { recordItemAudit } from "@/lib/audit";
import corsHeaders from "@/lib/cors";
import { getClientPromise } from "@/lib/mongodb";
import {
  errorResponse,
  printExceptionLog,
  successResponse,
} from "@/lib/utils";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function PUT(request, { params }) {
  try {
    const { item_id } = await params;

    if (!ObjectId.isValid(item_id)) {
      return errorResponse("Invalid Item ID format", 400);
    }

    const data = await request.json();
    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const result = await db.collection("item").updateOne(
      {
        _id: new ObjectId(item_id),
        status: { $ne: "DELETED" },
      },
      {
        $set: {
          name: data.name,
          category: data.category,
          price: data.price,
          amount: data.amount,
        },
      },
    );

    if (result.matchedCount === 0) {
      return errorResponse("Item not found", 404);
    }

    await recordItemAudit(db, request, "UPDATE_ITEM", item_id, {
      name: data.name,
      category: data.category,
    });

    return successResponse({ message: "Update Item Success" }, 200);
  } catch (error) {
    printExceptionLog("PUT Item", error);
    return errorResponse("PUT Item Internal Error", 500);
  }
}

export async function DELETE(request, { params }) {
  try {
    const { item_id } = await params;

    if (!ObjectId.isValid(item_id)) {
      return errorResponse("Invalid Item ID format", 400);
    }

    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    const result = await db.collection("item").updateOne(
      {
        _id: new ObjectId(item_id),
        status: { $ne: "DELETED" },
      },
      {
        $set: {
          status: "DELETED",
        },
      },
    );

    if (result.matchedCount === 0) {
      return errorResponse("Item not found", 404);
    }

    await recordItemAudit(db, request, "DELETE_ITEM", item_id);

    return successResponse({ message: "Soft Delete Success" }, 200);
  } catch (error) {
    printExceptionLog("DELETE Item", error);
    return errorResponse("DELETE Item Internal Error", 500);
  }
}