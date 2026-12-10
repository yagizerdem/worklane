import type { QueryFilter } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { AppError } from "@auxiliary/errors";
import {
  createCreateOrganizationSchema,
  createOrganizationListSchema,
  type OrganizationPage,
} from "@dtos/organization-dtos";
import { ApiFeatures } from "@lib/api-features";
import { authorize } from "@lib/authorize";
import { escapeRegExp, validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import {
  OrganizationModel,
  toOrganizationSummary,
  type Organization,
} from "@models/organization-model";

const createOrganizationSchema = createCreateOrganizationSchema();
const organizationListSchema = createOrganizationListSchema();

const defaultPageSize = 12;
const maxPageSize = 50;

export const GET = withErrorHandler(async (request) => {
  const user = await authorize();

  const params = new URLSearchParams(request.nextUrl.searchParams);
  const { search, role } = await validate(organizationListSchema, {
    search: params.get("search") ?? undefined,
    role: params.get("role") ?? undefined,
  });
  params.delete("search");
  params.delete("role");
  if (!params.has("limit")) params.set("limit", String(defaultPageSize));
  if (!params.has("offset")) params.set("offset", "0");
  if (!params.has("sort")) params.set("sort", "-updatedAt,_id");
  if (Number(params.get("limit")) > maxPageSize) {
    throw AppError.badRequest(`limit must be at most ${maxPageSize}`);
  }

  const filter: QueryFilter<Organization> =
    role === "admin"
      ? { adminUser: user.id }
      : role === "member"
        ? { members: user.id, adminUser: { $ne: user.id } }
        : { $or: [{ adminUser: user.id }, { members: user.id }] };
  if (search) filter.name = { $regex: escapeRegExp(search), $options: "i" };

  const features = new ApiFeatures(OrganizationModel.find(filter), params)
    .filter([])
    .sort(["name", "createdAt", "updatedAt", "_id"])
    .limit()
    .offset();

  const [organizations, total] = await Promise.all([
    features.query.lean().exec(),
    OrganizationModel.countDocuments(filter),
  ]);

  const body = ApiResponse.ok<OrganizationPage>({
    items: organizations.map((organization) =>
      toOrganizationSummary(organization, user.id),
    ),
    total,
    limit: Number(params.get("limit")),
    offset: Number(params.get("offset")),
  });
  return Response.json(body, { status: body.httpStatusCode });
});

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
