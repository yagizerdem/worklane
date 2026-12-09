import { ApiResponse } from "@auxiliary/api-response";
import { authorize } from "@lib/authorize";
import { createStreamToken } from "@lib/stream-chat-server";
import { withErrorHandler } from "@lib/with-error-handler";

export const GET = withErrorHandler(async () => {
  const user = await authorize();

  const body = ApiResponse.ok({ token: createStreamToken(user.id) });
  return Response.json(body, { status: body.httpStatusCode });
});
