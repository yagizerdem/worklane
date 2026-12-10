import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import { createCreateOrganizationSchema } from "@dtos/organization-dtos";
import { authorize } from "@lib/authorize";
import {
  deleteOrganizationWithContent,
  findOrganizationAsAdmin,
} from "@lib/organization-access";
import { validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import {
  OrganizationModel,
  toOrganizationSummary,
} from "@models/organization-model";

type OrganizationContext = RouteContext<"/api/organizations/[organizationId]">;

const updateOrganizationSchema = createCreateOrganizationSchema();

export const GET = withErrorHandler(
  async (_request, { params }: OrganizationContext) => {
    const user = await authorize();

    const { organizationId } = await params;
    if (!isValidObjectId(organizationId)) {
      throw AppError.notFound("Organization not found");
    }

    const organization = await OrganizationModel.findOne({
      _id: organizationId,
      $or: [{ adminUser: user.id }, { members: user.id }],
    }).lean();
    if (!organization) throw AppError.notFound("Organization not found");

    const body = ApiResponse.ok(toOrganizationSummary(organization, user.id));
    return Response.json(body, { status: body.httpStatusCode });
  },
);

export const PATCH = withErrorHandler(
  async (request, { params }: OrganizationContext) => {
    const user = await authorize();
    const { organizationId } = await params;
    const organization = await findOrganizationAsAdmin(organizationId, user.id);

    const { name, description } = await validate(
      updateOrganizationSchema,
      await request.json(),
    );

    organization.set({ name, description });
    await organization.save();

    const body = ApiResponse.ok(
      toOrganizationSummary(organization, user.id),
      "Organization updated",
    );
    return Response.json(body, { status: body.httpStatusCode });
  },
);

export const DELETE = withErrorHandler(
  async (_request, { params }: OrganizationContext) => {
    const user = await authorize();
    const { organizationId } = await params;
    const organization = await findOrganizationAsAdmin(organizationId, user.id);

    await deleteOrganizationWithContent(organization);

    const body = ApiResponse.ok({ id: organizationId }, "Organization deleted");
    return Response.json(body, { status: body.httpStatusCode });
  },
);
