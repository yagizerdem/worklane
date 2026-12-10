import { ApiResponse } from "@auxiliary/api-response";
import { createCreateOrganizationSchema } from "@dtos/organization-dtos";
import { authorize } from "@lib/authorize";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import {
  OrganizationModel,
  toOrganizationSummary,
} from "@models/organization-model";

const createOrganizationSchema = createCreateOrganizationSchema();

export const POST = withErrorHandler(async (request) => {
  const user = await authorize();

  const { name, description } = await validate(
    createOrganizationSchema,
    await request.json(),
  );

  const organization = await OrganizationModel.create({
    name,
    description,
    adminUser: user.id,
    members: [user.id],
  });

  const body = ApiResponse.created(
    toOrganizationSummary(organization, user.id),
    "Organization created",
  );
  return Response.json(body, { status: body.httpStatusCode });
});
