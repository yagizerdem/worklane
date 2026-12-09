import { Building2Icon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import HttpStatusCode from "@auxiliary/http-status-code";
import { badgeVariants } from "@components/ui/badge";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@components/ui/empty";
import { getMyOrganizations } from "@app/organizations/actions";
import { CreateOrganizationButton } from "@app/organizations/components/create-organization-button";
import { OrganizationMonogram } from "@app/organizations/components/organization-monogram";

export async function OrganizationList() {
  const response = await getMyOrganizations();

  if (response.httpStatusCode === HttpStatusCode.UNAUTHORIZED) {
    redirect("/auth/login?reason=unauthorized");
  }

  const organizations = response.data ?? [];

  if (organizations.length === 0) {
    return (
      <Empty className="rounded-2xl border border-dashed px-6 py-12">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Building2Icon />
          </EmptyMedia>
          <EmptyTitle>No organizations yet</EmptyTitle>
          <EmptyDescription>
            Create an organization to start working with your team.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <CreateOrganizationButton className="w-full sm:w-auto" />
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <section
      aria-labelledby="organization-count"
      className="flex flex-col gap-3"
    >
      <p id="organization-count" className="text-sm text-muted-foreground">
        {organizations.length === 1
          ? "1 organization"
          : `${organizations.length} organizations`}
      </p>
      <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
        {organizations.map((organization) => (
          <li key={organization.id}>
            <Link
              href={`/organizations/${organization.id}`}
              className="flex min-h-18 items-center gap-3 px-4 py-3.5 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:bg-muted sm:gap-4 sm:px-5"
            >
              <OrganizationMonogram
                id={organization.id}
                name={organization.name}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate font-medium">{organization.name}</h2>
                  {organization.isAdmin && (
                    <span className={badgeVariants({ variant: "secondary" })}>
                      Admin
                    </span>
                  )}
                </div>
                <p className="truncate text-sm text-muted-foreground">
                  {organization.description ?? "No description"}
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
                <UsersIcon className="size-4" aria-hidden="true" />
                {organization.memberCount}
                <span className="sr-only">
                  {organization.memberCount === 1 ? "member" : "members"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <CreateOrganizationButton variant="floating" />
    </section>
  );
}
