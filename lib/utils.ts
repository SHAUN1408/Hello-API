import { NextResponse } from "next/server";
import corsHeaders from "./cors";

export function printExceptionLog(
  logMessage: string,
  error: unknown,
) {
  console.log(`==>${logMessage} Exception`);
  console.log(error);
}

export function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { message },
    {
      status,
      headers: corsHeaders,
    },
  );
}

export function successResponse(jsonData: unknown, status: number) {
  return NextResponse.json(jsonData, {
    status,
    headers: corsHeaders,
  });
}