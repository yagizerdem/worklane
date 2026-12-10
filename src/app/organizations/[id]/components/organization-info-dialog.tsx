"use client";

import { format } from "date-fns";
import { CalendarIcon, PencilIcon, UserCogIcon, UsersIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  OrganizationMemberItem,
  sortMembersAdminFirst,
} from "@app/organizations/[id]/components/organization-member-item";
import { EditOrganizationDialog } from "@app/organizations/components/edit-organization-dialog";
import { OrganizationMonogram } from "@app/organizations/components/organization-monogram";
import { ProfileImageViewer } from "@components/profile-image-viewer";
import { Button } from "@components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import type {
  OrganizationMemeber,
  OrganizationSummary,
} from "@dtos/organization-dtos";

type OrganizationInfoDialogProps = {
  organization: OrganizationSummary;
  members: OrganizationMemeber[];
  currentUserId: string | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onManageMembers: () => void;
};

export function OrganizationInfoDialog({
  organization,
  members,
  currentUserId,
  open,
  onOpenChange,
  onManageMembers,
}: OrganizationInfoDialogProps) {
  const router = useRouter();
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader className="sr-only">
            <DialogTitle>Organization info</DialogTitle>
            <DialogDescription>
              Details and members of {organization.name}.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-3 text-center">
            <ProfileImageViewer
              src={organization.imageUrl ?? undefined}
              name={organization.name}
              className="rounded-2xl"
            >
              <OrganizationMonogram
                id={organization.id}
                name={organization.name}
                imageUrl={organization.imageUrl}
                className="size-24 rounded-2xl text-2xl"
              />
            </ProfileImageViewer>
            <div className="flex max-w-full min-w-0 flex-col gap-1">
              <h2 className="text-xl font-semibold tracking-tight break-words">
                {organization.name}
              </h2>
              <p className="text-sm whitespace-pre-line text-muted-foreground">
                {organization.description ?? "No description"}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5 tabular-nums">
                <UsersIcon className="size-4" aria-hidden="true" />
                {organization.memberCount === 1
                  ? "1 member"
                  : `${organization.memberCount} members`}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarIcon className="size-4" aria-hidden="true" />
                Created {format(new Date(organization.createdAt), "d MMM yyyy")}
              </span>
            </div>
            {organization.isAdmin && (
              <div className="flex flex-wrap justify-center gap-2">
                <Button
                  variant="outline"
                  className="h-11 gap-2 sm:h-9"
                  onClick={() => setIsEditOpen(true)}
                >
                  <PencilIcon />
                  Edit details
                </Button>
                <Button
                  variant="outline"
                  className="h-11 gap-2 sm:h-9"
                  onClick={onManageMembers}
                >
                  <UserCogIcon />
                  Manage members
                </Button>
              </div>
            )}
          </div>

          <section aria-labelledby="organization-members-heading">
            <h3
              id="organization-members-heading"
              className="mb-1 text-sm font-medium"
            >
              Members
            </h3>
            <ul className="-mx-2 flex flex-col">
              {sortMembersAdminFirst(members, organization.adminUserId).map(
                (member) => (
                  <OrganizationMemberItem
                    key={member.id}
                    member={member}
                    isAdmin={member.id === organization.adminUserId}
                    isCurrentUser={member.id === currentUserId}
                  />
                ),
              )}
            </ul>
          </section>
        </DialogContent>
      </Dialog>

      {organization.isAdmin && (
        <EditOrganizationDialog
          organization={organization}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
          onDeleted={() => router.replace("/organizations")}
        />
      )}
    </>
  );
}
