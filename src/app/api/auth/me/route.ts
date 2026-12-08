import { ApiResponse } from "@auxiliary/api-response";
import type { AuthUser } from "@dtos/auth-dtos";
import { authorize } from "@lib/authorize";
import { withErrorHandler } from "@lib/with-error-handler";

export const GET = withErrorHandler(async () => {
  const user = await authorize();

  const body = ApiResponse.ok<AuthUser>(user);
  return Response.json(body, { status: body.httpStatusCode });
});
