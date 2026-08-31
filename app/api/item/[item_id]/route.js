import { getClientPromise } from "@/lib/mongodb";
import { errorResponse, printExceptionLog, successResponse } from "@/lib/utils";
import { ObjectId } from "mongodb";

export async function DELETE(request, { params }) {
  try {
    const { item_id } = await params;

    // Validate MongoDB ObjectId format
    if (!ObjectId.isValid(item_id)) {
      return errorResponse("Invalid Item ID format", 400);
    }

    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);

    // Update status to DELETED (Soft Delete)
    await db.collection("item").updateOne(
      { _id: new ObjectId(item_id) },
      { $set: { status: "DELETED" } }
    );

    return successResponse({ message: "Soft Delete Success" }, 201);
  } catch (error) {
    printExceptionLog(error);
    return errorResponse("Failed to delete item", 500);
  }
}