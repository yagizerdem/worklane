"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import {
  RefreshCwIcon,
  SearchIcon,
  UserCogIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import { CreateGroupDialog } from "@app/organizations/[id]/components/create-group-dialog";
import { ManageMembersDialog } from "@app/organizations/[id]/components/manage-members-dialog";
import { OrganizationInfoDialog } from "@app/organizations/[id]/components/organization-info-dialog";
import { OrganizationMonogram } from "@app/organizations/components/organization-monogram";
import { organizationsQueryKey } from "@app/organizations/organization-requests";
import { PullToRefresh } from "@components/pull-to-refresh";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { Button } from "@components/ui/button";
import {
  Empty,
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
import { ProfileImageViewer } from "@components/profile-image-viewer";
import { ScrollArea } from "@components/ui/scroll-area";
import { Skeleton } from "@components/ui/skeleton";
import type { GroupSummary } from "@dtos/group-dtos";
import type {
  OrganizationMemeber,
  OrganizationSummary,
} from "@dtos/organization-dtos";
import { useAuthUser } from "@hooks/use-auth-user";
import { getProfileImageUrl } from "@lib/profile-image";
import { cn } from "@lib/utils";
import { useChat } from "@providers/chat-provider";

type Selection = { kind: "direct" | "group"; id: string };

type LeftBarProps = {
  organization: OrganizationSummary | null;
  organizationId: string;
  groups: GroupSummary[];
  isAdmin: boolean;
  selection: Selection | null;
  onSelect: (selection: Selection) => void;
  onGroupCreated: (group: GroupSummary) => void;
};

export function LeftBar({
  organization,
  organizationId,
  groups,
  isAdmin,
  selection,
  onSelect,
  onGroupCreated,
}: LeftBarProps) {
  const { organizationMembers } = useChat();
  const { authUser } = useAuthUser();
  const [search, setSearch] = useState("");
  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [isManageMembersOpen, setIsManageMembersOpen] = useState(false);
  const queryClient = useQueryClient();
  const organizationQueryKey = [...organizationsQueryKey, organizationId];
  const isRefreshing = useIsFetching({ queryKey: organizationQueryKey }) > 0;

  function refresh() {
    return queryClient.refetchQueries({ queryKey: organizationQueryKey });
  }

  const query = search.trim().toLowerCase();
  const matchingGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(query),
  );
  const members = organizationMembers
    .filter((member) =>
      [member.firstName, member.lastName, member.displayName].some((value) =>
        value.toLowerCase().includes(query),
      ),
    )
    .sort((a, b) =>
      `${a.firstName} ${a.lastName}`.localeCompare(
        `${b.firstName} ${b.lastName}`,
      ),
    );
  const invitableMembers = organizationMembers.filter(
    (member) => member.id !== authUser?.id,
  );
  const isEmpty = matchingGroups.length === 0 && members.length === 0;

  return (
    <aside
      aria-label="Chats"
      className={cn(
        "min-h-0 w-full flex-col border-r bg-card md:flex md:w-80 lg:w-96",
        selection ? "hidden" : "flex",
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between gap-1 pr-3 pl-2">
        {organization ? (
          <button
            type="button"
            onClick={() => setIsInfoOpen(true)}
            aria-label={`${organization.name} info`}
            className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl px-2 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <OrganizationMonogram
              id={organization.id}
              name={organization.name}
              imageUrl={organization.imageUrl}
              className="size-10"
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-semibold tracking-tight">
                {organization.name}
              </span>
              <span className="truncate text-xs text-muted-foreground">
                {organization.memberCount === 1
                  ? "1 member"
                  : `${organization.memberCount} members`}
              </span>
            </span>
          </button>
        ) : (
          <Skeleton className="mx-2 h-10 flex-1 rounded-xl" />
        )}
        {isAdmin && organization && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsManageMembersOpen(true)}
            aria-label="Manage members"
            title="Manage members"
            className="size-11 shrink-0 sm:size-9"
          >
            <UserCogIcon />
          </Button>
        )}
        {isAdmin && (
          <CreateGroupDialog
            organizationId={organizationId}
            members={invitableMembers}
            onCreated={onGroupCreated}
          />
        )}
      </div>
      {organization && (
        <OrganizationInfoDialog
          organization={organization}
          members={organizationMembers}
          currentUserId={authUser?.id}
          open={isInfoOpen}
          onOpenChange={setIsInfoOpen}
          onManageMembers={() => {
            setIsInfoOpen(false);
            setIsManageMembersOpen(true);
          }}
        />
      )}
      {organization?.isAdmin && (
        <ManageMembersDialog
          organization={organization}
          members={organizationMembers}
          currentUserId={authUser?.id}
          open={isManageMembersOpen}
          onOpenChange={setIsManageMembersOpen}
        />
      )}
      <div className="flex shrink-0 items-center gap-1 pb-2 pl-3 pr-1.5">
        <InputGroup className="h-11 flex-1 rounded-full bg-muted sm:h-9">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search groups and members"
            aria-label="Search groups and members"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </InputGroup>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => refresh()}
          disabled={isRefreshing}
          aria-label="Refresh chats"
          title="Refresh"
          className="size-11 shrink-0 sm:size-9"
        >
          <RefreshCwIcon className={cn(isRefreshing && "animate-spin")} />
        </Button>
      </div>
      <PullToRefresh onRefresh={refresh} className="min-h-0 flex-1">
        <ScrollArea className="h-full">
          {isEmpty ? (
            <Empty className="px-6 py-12">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <UsersIcon />
                </EmptyMedia>
                <EmptyTitle>
                  {query ? "No matches" : "No members yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {query
                    ? "Try a different name."
                    : "Members of this organization will appear here."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="pb-[env(safe-area-inset-bottom)]">
              {matchingGroups.length > 0 && (
                <section aria-labelledby="groups-heading">
                  <SectionHeading id="groups-heading">Groups</SectionHeading>
                  <ul>
                    {matchingGroups.map((group) => (
                      <GroupRow
                        key={group.id}
                        group={group}
                        isSelected={
                          selection?.kind === "group" &&
                          selection.id === group.id
                        }
                        onSelect={() =>
                          onSelect({ kind: "group", id: group.id })
                        }
                      />
                    ))}
                  </ul>
                </section>
              )}
              {members.length > 0 && (
                <section aria-labelledby="members-heading">
                  <SectionHeading id="members-heading">
                    Members · {organizationMembers.length}
                  </SectionHeading>
                  <ul>
                    {members.map((member) => (
                      <MemberRow
                        key={member.id}
                        member={member}
                        isCurrentUser={member.id === authUser?.id}
                        isSelected={
                          selection?.kind === "direct" &&
                          selection.id === member.id
                        }
                        onSelect={() =>
                          onSelect({ kind: "direct", id: member.id })
                        }
                      />
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </ScrollArea>
      </PullToRefresh>
    </aside>
  );
}

type SectionHeadingProps = {
  id: string;
  children: React.ReactNode;
};

function SectionHeading({ id, children }: SectionHeadingProps) {
  return (
    <h3
      id={id}
      className="px-4 pt-3 pb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase"
    >
      {children}
    </h3>
  );
}

type GroupRowProps = {
  group: GroupSummary;
  isSelected: boolean;
  onSelect: () => void;
};

function GroupRow({ group, isSelected, onSelect }: GroupRowProps) {
  return (
    <li
      className={cn(
        "flex min-h-16 items-center gap-3 pl-4 transition-colors",
        isSelected ? "bg-muted" : "hover:bg-muted/60",
      )}
    >
      <ProfileImageViewer src={group.imageUrl ?? undefined} name={group.name}>
        <Avatar className="size-12">
          {group.imageUrl && <AvatarImage src={group.imageUrl} alt="" />}
          <AvatarFallback>
            <UsersIcon className="size-5" />
          </AvatarFallback>
        </Avatar>
      </ProfileImageViewer>
      <button
        type="button"
        onClick={onSelect}
        aria-current={isSelected ? "true" : undefined}
        aria-label={`Open ${group.name}`}
        className="flex min-w-0 flex-1 flex-col justify-center self-stretch border-b py-3 pr-4 text-left outline-none focus-visible:bg-muted/60"
      >
        <span className="truncate font-medium">{group.name}</span>
        <span className="truncate text-sm text-muted-foreground">
          {group.memberCount === 1
            ? "1 member"
            : `${group.memberCount} members`}
        </span>
      </button>
    </li>
  );
}

type MemberRowProps = {
  member: OrganizationMemeber;
  isCurrentUser: boolean;
  isSelected: boolean;
  onSelect: () => void;
};

function MemberRow({
  member,
  isCurrentUser,
  isSelected,
  onSelect,
}: MemberRowProps) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`;
  const profileImageUrl = getProfileImageUrl(member);

  return (
    <li
      className={cn(
        "flex min-h-16 items-center gap-3 pl-4 transition-colors",
        isSelected ? "bg-muted" : !isCurrentUser && "hover:bg-muted/60",
      )}
    >
      <ProfileImageViewer src={profileImageUrl} name={fullName}>
        <Avatar className="size-12">
          {profileImageUrl && <AvatarImage src={profileImageUrl} alt="" />}
          <AvatarFallback className="uppercase">{initials}</AvatarFallback>
        </Avatar>
      </ProfileImageViewer>
      <button
        type="button"
        onClick={onSelect}
        disabled={isCurrentUser}
        aria-current={isSelected ? "true" : undefined}
        aria-label={isCurrentUser ? undefined : `Message ${fullName}`}
        className="flex min-w-0 flex-1 flex-col justify-center self-stretch border-b py-3 pr-4 text-left outline-none focus-visible:bg-muted/60 disabled:cursor-default"
      >
        <span className="truncate font-medium">
          {fullName}
          {isCurrentUser && (
            <span className="font-normal text-muted-foreground"> (You)</span>
          )}
        </span>
        <span className="truncate text-sm text-muted-foreground">
          @{member.displayName}
        </span>
      </button>
    </li>
  );
}
