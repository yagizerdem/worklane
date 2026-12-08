import "server-only";
import { isValidObjectId } from "mongoose";
import { cookies } from "next/headers";
import { ApiResponse, type IApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import HttpStatusCode from "@auxiliary/http-status-code";
import { connectDB } from "@lib/db";
import { verifyToken } from "@lib/jwt";
import { UserModel, toAuthUser } from "@models/user-model";
import { decodeJwt } from "jose";
import type { AuthUser } from "@dtos/auth-dtos";

export async function authorize(): Promise<AuthUser> {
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

  return toAuthUser(user);
}

export async function getCurrentUser(): Promise<IApiResponse<AuthUser | null>> {
  try {
    return { ...ApiResponse.ok(await authorize()) };
  } catch (error) {
    if (
      error instanceof AppError &&
      error.httpStatusCode === HttpStatusCode.UNAUTHORIZED
    ) {
      return { ...ApiResponse.unauthorized(error.message), data: null };
    }
    throw error;
  }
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
