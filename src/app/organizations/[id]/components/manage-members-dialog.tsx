"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SearchIcon, UserPlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import {
  OrganizationMemberItem,
  sortMembersAdminFirst,
} from "@app/organizations/[id]/components/organization-member-item";
import {
  getErrorBody,
  organizationsQueryKey,
} from "@app/organizations/organization-requests";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@components/ui/alert-dialog";
import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@components/ui/input-group";
import { Spinner } from "@components/ui/spinner";
import type {
  AddMemberDto,
  OrganizationMemeber,
  OrganizationSummary,
} from "@dtos/organization-dtos";
import { api } from "@lib/axios-wrapper";

const searchDelayMs = 300;

type ManageMembersDialogProps = {
  organization: OrganizationSummary;
  members: OrganizationMemeber[];
  currentUserId: string | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ManageMembersDialog({
  organization,
  members,
  currentUserId,
  open,
  onOpenChange,
}: ManageMembersDialogProps) {
  const queryClient = useQueryClient();
  const [memberToRemove, setMemberToRemove] =
    useState<OrganizationMemeber | null>(null);

  const removeMemberMutation = useMutation({
    mutationFn: (member: OrganizationMemeber) =>
      api.delete<IApiResponse<OrganizationSummary>>(
        `/organizations/${organization.id}/members/${member.id}`,
      ),
    onSuccess: (_response, member) => {
      toast.success(`${member.firstName} ${member.lastName} removed`);
      setMemberToRemove(null);
      queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
    },
    onError: (error) => {
      toast.error(getErrorBody(error)?.message ?? "Could not remove member.");
    },
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manage members</DialogTitle>
            <DialogDescription>
              Add people to {organization.name} or remove them. Removed members
              also leave its groups.
            </DialogDescription>
          </DialogHeader>

          <AddMemberSection organizationId={organization.id} />

          <section aria-labelledby="manage-members-heading">
            <h3
              id="manage-members-heading"
              className="mb-1 text-sm font-medium tabular-nums"
            >
              Members · {members.length}
            </h3>
            <ul className="-mx-2 flex flex-col">
              {sortMembersAdminFirst(members, organization.adminUserId).map(
                (member) => (
                  <OrganizationMemberItem
                    key={member.id}
                    member={member}
                    isAdmin={member.id === organization.adminUserId}
                    isCurrentUser={member.id === currentUserId}
                    onRemove={
                      member.id === organization.adminUserId
                        ? undefined
                        : () => setMemberToRemove(member)
                    }
                  />
                ),
              )}
            </ul>
          </section>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={memberToRemove !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setMemberToRemove(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Remove {memberToRemove?.firstName} {memberToRemove?.lastName}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              They will lose access to {organization.name}, its groups and their
              messages. You can add them again later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 sm:h-9">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className="h-11 sm:h-9"
              disabled={removeMemberMutation.isPending}
              onClick={() => {
                if (memberToRemove) removeMemberMutation.mutate(memberToRemove);
              }}
            >
              {removeMemberMutation.isPending ? "Removing..." : "Remove"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

type AddMemberSectionProps = {
  organizationId: string;
};

function AddMemberSection({ organizationId }: AddMemberSectionProps) {
  const queryClient = useQueryClient();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  const usersQuery = useQuery({
    queryKey: ["users", "search", search, organizationId],
    queryFn: () =>
      api.get<IApiResponse<OrganizationMemeber[]>>(
        `/users?${new URLSearchParams({ search, excludeOrganizationId: organizationId })}`,
      ),
    enabled: search.length > 0,
  });

  const addMemberMutation = useMutation({
    mutationFn: (user: OrganizationMemeber) =>
      api.post<IApiResponse<unknown>, AddMemberDto>(
        `/organizations/${organizationId}/members`,
        { userId: user.id },
      ),
    onSuccess: (_response, user) => {
      toast.success(`${user.firstName} ${user.lastName} added`);
      queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
      queryClient.invalidateQueries({ queryKey: ["users", "search"] });
    },
    onError: (error) => {
      toast.error(getErrorBody(error)?.message ?? "Could not add member.");
    },
  });

  function handleSearchChange(value: string) {
    setSearchInput(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => setSearch(value.trim()),
      searchDelayMs,
    );
  }

  const users = usersQuery.data?.data ?? [];

  return (
    <section
      aria-labelledby="add-member-heading"
      className="flex flex-col gap-2"
    >
      <h3 id="add-member-heading" className="text-sm font-medium">
        Add member
      </h3>
      <InputGroup className="h-11 rounded-full bg-muted sm:h-9">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          placeholder="Search people by name"
          aria-label="Search people to add"
          value={searchInput}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
      </InputGroup>
      {search &&
        (usersQuery.isPending ? (
          <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
            <Spinner />
            Searching…
          </p>
        ) : users.length === 0 ? (
          <p className="py-2 text-sm text-muted-foreground">
            No one outside the organization matches &ldquo;{search}&rdquo;.
          </p>
        ) : (
          <ul className="-mx-2 flex flex-col">
            {users.map((user) => (
              <OrganizationMemberItem
                key={user.id}
                member={user}
                action={
                  <Button
                    variant="outline"
                    className="h-11 shrink-0 gap-1.5 sm:h-8"
                    disabled={addMemberMutation.isPending}
                    onClick={() => addMemberMutation.mutate(user)}
                    aria-label={`Add ${user.firstName} ${user.lastName}`}
                  >
                    <UserPlusIcon />
                    Add
                  </Button>
                }
              />
            ))}
          </ul>
        ))}
    </section>
  );
}
