import "server-only";
import mongoose from "mongoose";
import { unstable_rethrow } from "next/navigation";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import HttpStatusCode from "@auxiliary/http-status-code";

type RouteHandler<TContext> = (
  request: NextRequest,
  context: TContext,
) => Response | Promise<Response>;

function isDuplicateKeyError(error: unknown): error is { keyValue?: object } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

function toApiResponse(error: unknown) {
  if (error instanceof AppError) {
    if (!error.isOperational) {
      console.error(error);
      return ApiResponse.failure(error.httpStatusCode, "Internal server error");
    }
    return ApiResponse.failure(
      error.httpStatusCode,
      error.message,
      error.formErrors,
    );
  }

  if (error instanceof z.ZodError) {
    const formErrors: FormErrors = {};
    for (const issue of error.issues) {
      formErrors[issue.path.join(".")] ??= issue.message;
    }
    return ApiResponse.badRequest("Validation failed", formErrors);
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const formErrors: FormErrors = Object.fromEntries(
      Object.entries(error.errors).map(([path, { message }]) => [
        path,
        message,
      ]),
    );
    return ApiResponse.badRequest("Validation failed", formErrors);
  }

  if (error instanceof mongoose.Error.CastError) {
    return ApiResponse.badRequest(`Invalid value for ${error.path}`);
  }

  if (isDuplicateKeyError(error)) {
    const fields = Object.keys(error.keyValue ?? {});
    return ApiResponse.conflict(
      fields.length
        ? `${fields.join(", ")} already exists`
        : "Resource already exists",
    );
  }

  if (error instanceof SyntaxError) {
    return ApiResponse.badRequest("Invalid JSON body");
  }

  console.error(error);
  return ApiResponse.internal();
}

export function withErrorHandler<TContext = unknown>(
  handler: RouteHandler<TContext>,
) {
  return async (request: NextRequest, context: TContext) => {
    try {
      return await handler(request, context);
    } catch (error) {
      unstable_rethrow(error);
      const body = toApiResponse(error);
      return Response.json(body, {
        status: body.httpStatusCode ?? HttpStatusCode.INTERNAL_SERVER_ERROR,
      });
    }
  };
}
