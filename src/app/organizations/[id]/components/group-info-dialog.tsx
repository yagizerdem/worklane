"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ImageUpIcon, UsersIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import { MemberPicker } from "@app/organizations/[id]/components/member-picker";
import { ProfileImageViewer } from "@components/profile-image-viewer";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { Button, buttonVariants } from "@components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@components/ui/field";
import { Input } from "@components/ui/input";
import {
  createUpdateGroupSchema,
  type GroupSummary,
  type UpdateGroupDto,
} from "@dtos/group-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { getProfileImageUrl } from "@lib/profile-image";
import { validate } from "@lib/utils";

const updateGroupSchema = createUpdateGroupSchema();

function getErrorBody(error: unknown) {
  return isAxiosError<IApiResponse<FormErrors | null>>(error)
    ? error.response?.data
    : undefined;
}

type GroupInfoDialogProps = {
  group: GroupSummary;
  isAdmin: boolean;
  currentUserId: string | undefined;
  members: OrganizationMemeber[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdated: (group: GroupSummary) => void;
};

export function GroupInfoDialog({
  open,
  onOpenChange,
  ...props
}: GroupInfoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <GroupInfo {...props} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

type GroupInfoProps = Omit<GroupInfoDialogProps, "open" | "onOpenChange"> & {
  onClose: () => void;
};

function GroupInfo({
  group,
  isAdmin,
  currentUserId,
  members,
  onUpdated,
  onClose,
}: GroupInfoProps) {
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);
  const [selectedMemberIds, setSelectedMemberIds] = useState(
    () =>
      new Set(group.memberIds.filter((memberId) => memberId !== currentUserId)),
  );

  const groupMembers = members.filter((member) =>
    group.memberIds.includes(member.id),
  );
  const selectableMembers = members.filter(
    (member) => member.id !== currentUserId,
  );

  const updateGroupMutation = useMutation<
    IApiResponse<GroupSummary>,
    ApiErrorResponse,
    UpdateGroupDto
  >({
    mutationFn: (dto) =>
      api.patch<IApiResponse<GroupSummary>, UpdateGroupDto>(
        `/organizations/groups/${group.id}`,
        dto,
      ),
  });

  const uploadImageMutation = useMutation<
    IApiResponse<GroupSummary>,
    ApiErrorResponse,
    File
  >({
    mutationFn: (image) => {
      const formData = new FormData();
      formData.append("image", image);
      return api.put<IApiResponse<GroupSummary>, FormData>(
        `/organizations/groups/${group.id}/image`,
        formData,
      );
    },
    onSuccess: (response) => {
      toast.success("Group photo updated");
      onUpdated(response.data);
    },
    onError: (error) => {
      const body = getErrorBody(error);
      toast.error(
        body?.data?.image ?? body?.message ?? "Could not update the photo.",
      );
    },
  });

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    event.target.value = "";
    if (image) uploadImageMutation.mutate(image);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFormErrors(null);

    try {
      const dto = await validate(
        updateGroupSchema,
        {
          name: String(formData.get("name") ?? ""),
          memberIds: [...selectedMemberIds],
        },
        "Please fix the errors in the form.",
      );
      const response = await updateGroupMutation.mutateAsync(dto);
      toast.success(`${response.data.name} updated`);
      onUpdated(response.data);
      onClose();
    } catch (error) {
      if (error instanceof AppError) {
        setFormErrors(error.formErrors ?? null);
        toast.error(error.message);
        return;
      }

      const body = getErrorBody(error);
      setFormErrors(body?.data ?? null);
      toast.error(body?.message ?? "Something went wrong. Please try again.");
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Group info</DialogTitle>
        <DialogDescription>
          {isAdmin
            ? "Change the group's photo, name and members."
            : "Only the members below can see this group's messages."}
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col items-center gap-3">
        <ProfileImageViewer src={group.imageUrl ?? undefined} name={group.name}>
          <Avatar className="size-24">
            {group.imageUrl && <AvatarImage src={group.imageUrl} alt="" />}
            <AvatarFallback>
              <UsersIcon className="size-10" />
            </AvatarFallback>
          </Avatar>
        </ProfileImageViewer>
        {isAdmin && (
          <>
            <label
              htmlFor="groupImage"
              aria-disabled={uploadImageMutation.isPending}
              className={buttonVariants({
                variant: "outline",
                className:
                  "h-11 cursor-pointer aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:h-9",
              })}
            >
              <ImageUpIcon />
              {uploadImageMutation.isPending ? "Uploading..." : "Change photo"}
            </label>
            <input
              id="groupImage"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              disabled={uploadImageMutation.isPending}
              onChange={handleImageChange}
            />
          </>
        )}
      </div>

      {isAdmin ? (
        <form id="update-group-form" onSubmit={handleSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={!!formErrors?.name}>
              <FieldLabel htmlFor="groupInfoName">Name</FieldLabel>
              <Input
                id="groupInfoName"
                name="name"
                defaultValue={group.name}
                maxLength={64}
                autoComplete="off"
                aria-invalid={!!formErrors?.name}
                className="h-11 sm:h-9"
                required
              />
              <FieldError>{formErrors?.name}</FieldError>
            </Field>
            <MemberPicker
              members={selectableMembers}
              selectedMemberIds={selectedMemberIds}
              onSelectedMemberIdsChange={setSelectedMemberIds}
              error={formErrors?.memberIds}
            />
          </FieldGroup>
        </form>
      ) : (
        <section aria-labelledby="group-members-heading">
          <h3
            id="group-members-heading"
            className="mb-1 text-center text-lg font-semibold"
          >
            {group.name}
          </h3>
          <p className="mb-3 text-center text-sm text-muted-foreground">
            {group.memberCount === 1
              ? "1 member"
              : `${group.memberCount} members`}
          </p>
          <ul className="-mx-2 flex flex-col">
            {groupMembers.map((member) => (
              <GroupMemberItem
                key={member.id}
                member={member}
                isCurrentUser={member.id === currentUserId}
              />
            ))}
          </ul>
        </section>
      )}

      <DialogFooter>
        <DialogClose
          render={<Button variant="outline" className="h-11 sm:h-9" />}
        >
          {isAdmin ? "Cancel" : "Close"}
        </DialogClose>
        {isAdmin && (
          <Button
            type="submit"
            form="update-group-form"
            disabled={updateGroupMutation.isPending}
            className="h-11 sm:h-9"
          >
            {updateGroupMutation.isPending ? "Saving..." : "Save changes"}
          </Button>
        )}
      </DialogFooter>
    </>
  );
}

type GroupMemberItemProps = {
  member: OrganizationMemeber;
  isCurrentUser: boolean;
};

function GroupMemberItem({ member, isCurrentUser }: GroupMemberItemProps) {
  const fullName = `${member.firstName} ${member.lastName}`;
  const initials = `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`;
  const profileImageUrl = getProfileImageUrl(member);

  return (
    <li className="flex min-h-12 items-center gap-3 px-2 py-1.5">
      <ProfileImageViewer src={profileImageUrl} name={fullName}>
        <Avatar className="size-8">
          {profileImageUrl && <AvatarImage src={profileImageUrl} alt="" />}
          <AvatarFallback className="text-xs uppercase">
            {initials}
          </AvatarFallback>
        </Avatar>
      </ProfileImageViewer>
      <span className="min-w-0 flex-1 truncate text-sm">
        {fullName}
        {isCurrentUser && <span className="text-muted-foreground"> (You)</span>}
      </span>
    </li>
  );
}
