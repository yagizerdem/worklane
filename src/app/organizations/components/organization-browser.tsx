"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  Building2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LayoutGridIcon,
  ListIcon,
  PencilIcon,
  RefreshCwIcon,
  SearchIcon,
  SearchXIcon,
  UsersIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import HttpStatusCode from "@auxiliary/http-status-code";
import { CreateOrganizationButton } from "@app/organizations/components/create-organization-button";
import { EditOrganizationDialog } from "@app/organizations/components/edit-organization-dialog";
import { OrganizationListSkeleton } from "@app/organizations/components/organization-list-skeleton";
import { OrganizationMonogram } from "@app/organizations/components/organization-monogram";
import {
  fetchOrganizationPage,
  getOrganizationListQueryKey,
} from "@app/organizations/organization-requests";
import { PullToRefresh } from "@components/pull-to-refresh";
import { badgeVariants } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@components/ui/empty";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@components/ui/input-group";
import { NativeSelect, NativeSelectOption } from "@components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "@components/ui/toggle-group";
import {
  organizationRoles,
  type OrganizationRole,
  type OrganizationSummary,
} from "@dtos/organization-dtos";
import { cn } from "@lib/utils";

const pageSize = 12;
const searchDelayMs = 300;

type OrganizationView = "list" | "grid";

function parseRole(value: string | null): OrganizationRole | null {
  return organizationRoles.find((role) => role === value) ?? null;
}

function parsePage(value: string | null) {
  const page = Number(value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

function getVisiblePages(page: number, pageCount: number) {
  const start = Math.max(1, Math.min(page - 1, pageCount - 2));
  const end = Math.min(pageCount, start + 2);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function OrganizationBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search")?.trim() ?? "";
  const role = parseRole(searchParams.get("role"));
  const view: OrganizationView =
    searchParams.get("view") === "grid" ? "grid" : "list";
  const page = parsePage(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(search);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [editingOrganization, setEditingOrganization] =
    useState<OrganizationSummary | null>(null);

  const listParams = { search, role, page, pageSize };
  const organizationsQuery = useQuery({
    queryKey: getOrganizationListQueryKey(listParams),
    queryFn: () => fetchOrganizationPage(listParams),
    placeholderData: keepPreviousData,
  });

  const isUnauthorized =
    isAxiosError(organizationsQuery.error) &&
    organizationsQuery.error.response?.status === HttpStatusCode.UNAUTHORIZED;

  useEffect(() => {
    if (isUnauthorized) router.replace("/auth/login?reason=unauthorized");
  }, [isUnauthorized, router]);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  function updateParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => updateParams({ search: value.trim() || null, page: null }),
      searchDelayMs,
    );
  }

  function goToPage(nextPage: number) {
    updateParams({ page: nextPage > 1 ? String(nextPage) : null });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const result = organizationsQuery.data?.data;
  const organizations = result?.items ?? [];
  const total = result?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const isFiltered = Boolean(search || role);

  const hasOrganizations = organizations.length > 0;

  return (
    <>
      <PullToRefresh onRefresh={() => organizationsQuery.refetch()}>
        <section aria-label="Organizations" className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <InputGroup className="h-11 flex-1 rounded-full bg-muted sm:h-9">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                placeholder="Search organizations"
                aria-label="Search organizations"
                value={searchInput}
                onChange={(event) => handleSearchChange(event.target.value)}
              />
            </InputGroup>
            <div className="flex items-center justify-between gap-2">
              <NativeSelect
                aria-label="Filter by role"
                value={role ?? ""}
                onChange={(event) =>
                  updateParams({ role: event.target.value || null, page: null })
                }
                className="h-11 sm:h-9"
              >
                <NativeSelectOption value="">All roles</NativeSelectOption>
                <NativeSelectOption value="admin">Admin</NativeSelectOption>
                <NativeSelectOption value="member">Member</NativeSelectOption>
              </NativeSelect>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => organizationsQuery.refetch()}
                disabled={organizationsQuery.isFetching}
                aria-label="Refresh organizations"
                title="Refresh"
                className="ml-auto size-11 sm:size-9"
              >
                <RefreshCwIcon
                  className={cn(
                    organizationsQuery.isFetching && "animate-spin",
                  )}
                />
              </Button>
              <ToggleGroup
                aria-label="View"
                variant="outline"
                spacing={0}
                value={[view]}
                onValueChange={(value: string[]) => {
                  const nextView = value[0];
                  if (nextView) {
                    updateParams({ view: nextView === "grid" ? "grid" : null });
                  }
                }}
              >
                <ToggleGroupItem
                  value="list"
                  aria-label="List view"
                  className="size-11 sm:size-9"
                >
                  <ListIcon />
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="grid"
                  aria-label="Grid view"
                  className="size-11 sm:size-9"
                >
                  <LayoutGridIcon />
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>

          {organizationsQuery.isPending ? (
            <OrganizationListSkeleton />
          ) : organizationsQuery.isError && !isUnauthorized ? (
            <Empty className="rounded-2xl border border-dashed px-6 py-12">
              <EmptyHeader>
                <EmptyTitle>Organizations could not be loaded</EmptyTitle>
                <EmptyDescription>
                  Check your connection and try again.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button
                  variant="outline"
                  className="h-11 sm:h-9"
                  onClick={() => organizationsQuery.refetch()}
                >
                  Try again
                </Button>
              </EmptyContent>
            </Empty>
          ) : organizations.length === 0 ? (
            <Empty className="rounded-2xl border border-dashed px-6 py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  {isFiltered ? <SearchXIcon /> : <Building2Icon />}
                </EmptyMedia>
                <EmptyTitle>
                  {isFiltered
                    ? "No matching organizations"
                    : "No organizations yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {isFiltered
                    ? "Try a different name or role."
                    : "Create an organization to start working with your team."}
                </EmptyDescription>
              </EmptyHeader>
              {!isFiltered && (
                <EmptyContent>
                  <CreateOrganizationButton className="w-full sm:w-auto" />
                </EmptyContent>
              )}
            </Empty>
          ) : (
            <>
              <p
                aria-live="polite"
                className="text-sm text-muted-foreground tabular-nums"
              >
                {total === 1 ? "1 organization" : `${total} organizations`}
              </p>
              <ul
                className={cn(
                  "transition-opacity",
                  organizationsQuery.isPlaceholderData && "opacity-60",
                  view === "grid"
                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
                    : "divide-y overflow-hidden rounded-2xl border bg-card",
                )}
              >
                {organizations.map((organization) =>
                  view === "grid" ? (
                    <OrganizationCard
                      key={organization.id}
                      organization={organization}
                      onEdit={() => setEditingOrganization(organization)}
                    />
                  ) : (
                    <OrganizationRow
                      key={organization.id}
                      organization={organization}
                      onEdit={() => setEditingOrganization(organization)}
                    />
                  ),
                )}
              </ul>
              {pageCount > 1 && (
                <OrganizationPagination
                  page={Math.min(page, pageCount)}
                  pageCount={pageCount}
                  onPageChange={goToPage}
                />
              )}
            </>
          )}
        </section>
      </PullToRefresh>
      {hasOrganizations && <CreateOrganizationButton variant="floating" />}
      {editingOrganization && (
        <EditOrganizationDialog
          organization={editingOrganization}
          open
          onOpenChange={(open) => {
            if (!open) setEditingOrganization(null);
          }}
        />
      )}
    </>
  );
}

type OrganizationItemProps = {
  organization: OrganizationSummary;
  onEdit: () => void;
};

function EditButton({ organization, onEdit }: OrganizationItemProps) {
  if (!organization.isAdmin) return null;

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onEdit}
      aria-label={`Edit ${organization.name}`}
      className="size-11 shrink-0 sm:size-9"
    >
      <PencilIcon />
    </Button>
  );
}

function MemberCount({ count }: { count: number }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground tabular-nums">
      <UsersIcon className="size-4" aria-hidden="true" />
      {count}
      <span className="sr-only">{count === 1 ? "member" : "members"}</span>
    </span>
  );
}

function OrganizationRow({ organization, onEdit }: OrganizationItemProps) {
  return (
    <li className="flex items-center pr-2 sm:pr-3">
      <Link
        href={`/organizations/${organization.id}`}
        className="flex min-h-18 min-w-0 flex-1 items-center gap-3 px-4 py-3.5 outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset active:bg-muted sm:gap-4 sm:px-5"
      >
        <OrganizationMonogram
          id={organization.id}
          name={organization.name}
          imageUrl={organization.imageUrl}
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
        <MemberCount count={organization.memberCount} />
      </Link>
      <EditButton organization={organization} onEdit={onEdit} />
    </li>
  );
}

function OrganizationCard({ organization, onEdit }: OrganizationItemProps) {
  return (
    <li className="relative flex flex-col rounded-2xl border bg-card transition-colors hover:bg-muted/50">
      <Link
        href={`/organizations/${organization.id}`}
        className="flex flex-1 flex-col gap-3 rounded-2xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-5"
      >
        <OrganizationMonogram
          id={organization.id}
          name={organization.name}
          imageUrl={organization.imageUrl}
          className="size-14 rounded-2xl"
        />
        <div className="flex min-w-0 items-center gap-2 pr-10">
          <h2 className="truncate font-medium">{organization.name}</h2>
          {organization.isAdmin && (
            <span className={badgeVariants({ variant: "secondary" })}>
              Admin
            </span>
          )}
        </div>
        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {organization.description ?? "No description"}
        </p>
        <MemberCount count={organization.memberCount} />
      </Link>
      <div className="absolute top-2 right-2">
        <EditButton organization={organization} onEdit={onEdit} />
      </div>
    </li>
  );
}

type OrganizationPaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

function OrganizationPagination({
  page,
  pageCount,
  onPageChange,
}: OrganizationPaginationProps) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center">
      <ul className="flex items-center gap-1">
        <li>
          <Button
            variant="ghost"
            className="h-11 gap-1 pl-2 sm:h-9"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Go to previous page"
          >
            <ChevronLeftIcon />
            <span className="hidden sm:inline">Previous</span>
          </Button>
        </li>
        {getVisiblePages(page, pageCount).map((pageNumber) => (
          <li key={pageNumber}>
            <Button
              variant={pageNumber === page ? "outline" : "ghost"}
              className="size-11 tabular-nums sm:size-9"
              aria-current={pageNumber === page ? "page" : undefined}
              aria-label={`Page ${pageNumber}`}
              onClick={() => onPageChange(pageNumber)}
            >
              {pageNumber}
            </Button>
          </li>
        ))}
        <li>
          <Button
            variant="ghost"
            className="h-11 gap-1 pr-2 sm:h-9"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
            aria-label="Go to next page"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRightIcon />
          </Button>
        </li>
      </ul>
      <p className="sr-only" aria-live="polite">
        Page {page} of {pageCount}
      </p>
    </nav>
  );
}
