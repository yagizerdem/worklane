import mongoose from "mongoose";
import { connection } from "next/server";
import { ApiResponse } from "@auxiliary/api-response";
import { connectDB } from "@lib/db";
import { withErrorHandler } from "@lib/with-error-handler";

export const GET = withErrorHandler(async () => {
  await connection();
  await connectDB();
  await mongoose.connection.db?.admin().ping();

  const body = ApiResponse.ok({
    status: "ok",
    database: "connected",
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
  return Response.json(body, { status: body.httpStatusCode });
});
