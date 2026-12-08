import "server-only";
import { isValidObjectId } from "mongoose";
import { cookies } from "next/headers";
import { AppError } from "@auxiliary/errors";
import { connectDB } from "@lib/db";
import { verifyToken } from "@lib/jwt";
import { UserModel, type UserDocument } from "@models/user-model";
import { decodeJwt } from "jose";

export async function authorize(): Promise<UserDocument> {
  const token = (await cookies()).get(AUTH_COOKIE_NAME)?.value;
  if (!token) throw AppError.unauthorized();

  const result = await verifyToken(token);
  if (!result.valid) {
    throw AppError.unauthorized(
      result.reason === "expired" ? "Session expired" : "Invalid token",
    );
  }

  const userId = result.payload.sub;
  if (!isValidObjectId(userId)) throw AppError.unauthorized("Invalid token");

  await connectDB();
  const user = await UserModel.findById(userId);
  if (!user) throw AppError.unauthorized("User not found");

  return user;
}

export const AUTH_COOKIE_NAME = "auth_token";

export async function setAuthCookie(token: string) {
  const { exp } = decodeJwt(token);
  const cookieStore = await cookies();

  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: exp ? new Date(exp * 1000) : undefined,
  });
}

export async function deleteAuthCookie() {
  (await cookies()).delete(AUTH_COOKIE_NAME);
}
