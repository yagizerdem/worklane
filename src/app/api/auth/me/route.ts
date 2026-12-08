import { ApiResponse } from "@auxiliary/api-response";
import type { AuthUser } from "@dtos/auth-dtos";
import { authorize } from "@lib/authorize";
import { withErrorHandler } from "@lib/with-error-handler";
import { toAuthUser } from "@models/user-model";

export const GET = withErrorHandler(async () => {
  const user = await authorize();

  const body = ApiResponse.ok<AuthUser>(toAuthUser(user));
  return Response.json(body, { status: body.httpStatusCode });
});
