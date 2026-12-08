import { ApiResponse } from "@auxiliary/api-response";
import { deleteAuthCookie } from "@lib/authorize";
import { withErrorHandler } from "@lib/with-error-handler";

export const POST = withErrorHandler(async () => {
  await deleteAuthCookie();

  const body = ApiResponse.ok(null, "Signed out");
  return Response.json(body, { status: body.httpStatusCode });
});
