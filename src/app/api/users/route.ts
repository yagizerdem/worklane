import { isValidObjectId } from "mongoose";
import { ApiResponse } from "@auxiliary/api-response";
import { createUserSearchSchema } from "@dtos/organization-dtos";
import { authorize } from "@lib/authorize";
import { escapeRegExp, validate } from "@lib/utils";
import { withErrorHandler } from "@lib/with-error-handler";
import { OrganizationModel } from "@models/organization-model";
import {
  UserModel,
  organizationMemberFields,
  toOrganizationMember,
} from "@models/user-model";

const userSearchSchema = createUserSearchSchema();
const maxResults = 10;

export const GET = withErrorHandler(async (request) => {
  await authorize();

  const { search, excludeOrganizationId } = await validate(userSearchSchema, {
    search: request.nextUrl.searchParams.get("search") ?? "",
    excludeOrganizationId:
      request.nextUrl.searchParams.get("excludeOrganizationId") ?? undefined,
  });

  const excludedUserIds =
    excludeOrganizationId && isValidObjectId(excludeOrganizationId)
      ? ((
          await OrganizationModel.findById(excludeOrganizationId)
            .select("adminUser members")
            .lean()
        )?.members ?? [])
      : [];

  const pattern = { $regex: escapeRegExp(search), $options: "i" };
  const users = await UserModel.find({
    _id: { $nin: excludedUserIds },
    $or: [
      { displayName: pattern },
      { firstName: pattern },
      { lastName: pattern },
    ],
  })
    .select(organizationMemberFields)
    .sort({ displayName: 1 })
    .limit(maxResults);

  const body = ApiResponse.ok(users.map(toOrganizationMember));
  return Response.json(body, { status: body.httpStatusCode });
});
