import type { Db } from "mongodb";
import {
  X_HEADER_USER_EMAIL,
  X_HEADER_USER_ID,
  X_HEADER_USER_NAME,
} from "./constant";

export async function recordItemAudit(
  db: Db,
  request: Request,
  action: string,
  itemId: string | null,
  details: Record<string, unknown> = {},
) {
  await db.collection("audit_log").insertOne({
    resource: "item",
    action,
    itemId,
    user: {
      id: request.headers.get(X_HEADER_USER_ID),
      username: request.headers.get(X_HEADER_USER_NAME),
      email: request.headers.get(X_HEADER_USER_EMAIL),
    },
    details,
    createdAt: new Date(),
  });
}