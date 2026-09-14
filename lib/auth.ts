import jwt from "jsonwebtoken";
import { X_HEADER_USER_ID } from "./constant";

const JWT_SECRET = process.env.JWT_SECRET || "";

export function verifyJWT(request: any) {
  try {
    const token = request.cookies.get("token")?.value;

    if (!token || !JWT_SECRET) {
      return null;
    }

    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    console.log("==> Verify Token Exception");
    console.log(error);
    return null;
  }
}

export function isAdmin(request: Request) {
  const userId = Number(request.headers.get(X_HEADER_USER_ID));
  return userId === -1;
}