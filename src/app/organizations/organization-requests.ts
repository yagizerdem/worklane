import { isAxiosError } from "axios";
import type { IApiResponse } from "@auxiliary/api-response";
import type { FormErrors } from "@auxiliary/errors";
import type {
  OrganizationPage,
  OrganizationRole,
  OrganizationSummary,
} from "@dtos/organization-dtos";
import { api } from "@lib/axios-wrapper";

export const organizationsQueryKey = ["organizations"] as const;

export type OrganizationListParams = {
  search: string;
  role: OrganizationRole | null;
  page: number;
  pageSize: number;
};

export function getOrganizationListQueryKey(params: OrganizationListParams) {
  return [...organizationsQueryKey, "list", params] as const;
}

export function fetchOrganizationPage({
  search,
  role,
  page,
  pageSize,
}: OrganizationListParams) {
  const searchParams = new URLSearchParams({
    limit: String(pageSize),
    offset: String((page - 1) * pageSize),
    sort: "-updatedAt,_id",
  });
  if (search) searchParams.set("search", search);
  if (role) searchParams.set("role", role);

  return api.get<IApiResponse<OrganizationPage>>(
    `/organizations?${searchParams}`,
  );
}

export function uploadOrganizationImage(organizationId: string, image: File) {
  const formData = new FormData();
  formData.append("image", image);
  return api.put<IApiResponse<OrganizationSummary>, FormData>(
    `/organizations/${organizationId}/image`,
    formData,
  );
}

export function getErrorBody(error: unknown) {
  return isAxiosError<IApiResponse<FormErrors | null>>(error)
    ? error.response?.data
    : undefined;
}
