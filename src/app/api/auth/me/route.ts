import { AppError } from "@auxiliary/errors";
import { withErrorHandler } from "@lib/with-error-handler";

export const GET = withErrorHandler(async () => {
  throw AppError.notImplemented();
});
