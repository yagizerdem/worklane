"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { UsersRoundIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import { MemberPicker } from "@app/organizations/[id]/components/member-picker";
import { Button } from "@components/ui/button";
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
  createCreateGroupSchema,
  type CreateGroupDto,
  type GroupSummary,
} from "@dtos/group-dtos";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { validate } from "@lib/utils";

const createGroupSchema = createCreateGroupSchema();

type CreateGroupDialogProps = {
  organizationId: string;
  members: OrganizationMemeber[];
  onCreated: (group: GroupSummary) => void;
};

export function CreateGroupDialog({
  organizationId,
  members,
  onCreated,
}: CreateGroupDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);
  const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(
    () => new Set(),
  );

  const createGroupMutation = useMutation<
    IApiResponse<GroupSummary>,
    ApiErrorResponse,
    CreateGroupDto
  >({
    mutationFn: (dto) =>
      api.post<IApiResponse<GroupSummary>, CreateGroupDto>(
        "/organizations/groups",
        dto,
      ),
  });

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
    if (!open) {
      setFormErrors(null);
      setSelectedMemberIds(new Set());
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFormErrors(null);

    try {
      const dto = await validate(
        createGroupSchema,
        {
          organizationId,
          name: String(formData.get("name") ?? ""),
          memberIds: [...selectedMemberIds],
        },
        "Please fix the errors in the form.",
      );
      const response = await createGroupMutation.mutateAsync(dto);
      handleOpenChange(false);
      toast.success(`${response.data.name} created`);
      onCreated(response.data);
    } catch (error) {
      if (error instanceof AppError) {
        setFormErrors(error.formErrors ?? null);
        toast.error(error.message);
        return;
      }

      const body = isAxiosError<IApiResponse<FormErrors | null>>(error)
        ? error.response?.data
        : undefined;
      setFormErrors(body?.data ?? null);
      toast.error(body?.message ?? "Something went wrong. Please try again.");
    }
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(true)}
        aria-label="New group"
        title="New group"
        className="size-11 shrink-0 sm:size-9"
      >
        <UsersRoundIcon />
      </Button>

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New group</DialogTitle>
            <DialogDescription>
              Only the members you add can see the group&apos;s messages.
            </DialogDescription>
          </DialogHeader>
          <form id="create-group-form" onSubmit={handleSubmit} noValidate>
            <FieldGroup>
              <Field data-invalid={!!formErrors?.name}>
                <FieldLabel htmlFor="groupName">Name</FieldLabel>
                <Input
                  id="groupName"
                  name="name"
                  maxLength={64}
                  autoComplete="off"
                  aria-invalid={!!formErrors?.name}
                  className="h-11 sm:h-9"
                  required
                />
                <FieldError>{formErrors?.name}</FieldError>
              </Field>
              <MemberPicker
                members={members}
                selectedMemberIds={selectedMemberIds}
                onSelectedMemberIdsChange={setSelectedMemberIds}
                error={formErrors?.memberIds}
              />
            </FieldGroup>
          </form>
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" className="h-11 sm:h-9" />}
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              form="create-group-form"
              disabled={createGroupMutation.isPending}
              className="h-11 sm:h-9"
            >
              {createGroupMutation.isPending ? "Creating..." : "Create group"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
