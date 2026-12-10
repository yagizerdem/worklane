"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImageUpIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import { DeleteOrganizationSection } from "@app/organizations/components/delete-organization-section";
import { OrganizationMonogram } from "@app/organizations/components/organization-monogram";
import {
  getErrorBody,
  organizationsQueryKey,
  uploadOrganizationImage,
} from "@app/organizations/organization-requests";
import { ProfileImageViewer } from "@components/profile-image-viewer";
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@components/ui/field";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import {
  createCreateOrganizationSchema,
  type CreateOrganizationDto,
  type OrganizationSummary,
} from "@dtos/organization-dtos";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { validate } from "@lib/utils";

const updateOrganizationSchema = createCreateOrganizationSchema();

type EditOrganizationDialogProps = {
  organization: OrganizationSummary;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
};

export function EditOrganizationDialog({
  organization,
  open,
  onOpenChange,
  onDeleted,
}: EditOrganizationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <EditOrganizationForm
          organization={organization}
          onClose={() => onOpenChange(false)}
          onDeleted={() => {
            onOpenChange(false);
            onDeleted?.();
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

type EditOrganizationFormProps = {
  organization: OrganizationSummary;
  onClose: () => void;
  onDeleted: () => void;
};

function EditOrganizationForm({
  organization,
  onClose,
  onDeleted,
}: EditOrganizationFormProps) {
  const queryClient = useQueryClient();
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);
  const [imageUrl, setImageUrl] = useState(organization.imageUrl);

  const updateMutation = useMutation<
    IApiResponse<OrganizationSummary>,
    ApiErrorResponse,
    CreateOrganizationDto
  >({
    mutationFn: (dto) =>
      api.patch<IApiResponse<OrganizationSummary>, CreateOrganizationDto>(
        `/organizations/${organization.id}`,
        dto,
      ),
  });

  const uploadImageMutation = useMutation<
    IApiResponse<OrganizationSummary>,
    ApiErrorResponse,
    File
  >({
    mutationFn: (image) => uploadOrganizationImage(organization.id, image),
    onSuccess: (response) => {
      setImageUrl(response.data.imageUrl);
      toast.success("Organization photo updated");
      queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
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
        updateOrganizationSchema,
        {
          name: String(formData.get("name") ?? ""),
          description: String(formData.get("description") ?? ""),
        },
        "Please fix the errors in the form.",
      );
      const response = await updateMutation.mutateAsync(dto);
      toast.success(`${response.data.name} updated`);
      queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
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
        <DialogTitle>Edit organization</DialogTitle>
        <DialogDescription>
          Change the organization&apos;s photo, name and description.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col items-center gap-3">
        <ProfileImageViewer
          src={imageUrl ?? undefined}
          name={organization.name}
          className="rounded-2xl"
        >
          <OrganizationMonogram
            id={organization.id}
            name={organization.name}
            imageUrl={imageUrl}
            className="size-24 rounded-2xl text-2xl"
          />
        </ProfileImageViewer>
        <label
          htmlFor="organizationImage"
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
          id="organizationImage"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          disabled={uploadImageMutation.isPending}
          onChange={handleImageChange}
        />
      </div>

      <form id="edit-organization-form" onSubmit={handleSubmit} noValidate>
        <FieldGroup>
          <Field data-invalid={!!formErrors?.name}>
            <FieldLabel htmlFor="editOrganizationName">Name</FieldLabel>
            <Input
              id="editOrganizationName"
              name="name"
              defaultValue={organization.name}
              maxLength={64}
              autoComplete="organization"
              aria-invalid={!!formErrors?.name}
              className="h-11 sm:h-9"
              required
            />
            <FieldError>{formErrors?.name}</FieldError>
          </Field>
          <Field data-invalid={!!formErrors?.description}>
            <FieldLabel htmlFor="editOrganizationDescription">
              Description
            </FieldLabel>
            <Textarea
              id="editOrganizationDescription"
              name="description"
              defaultValue={organization.description ?? ""}
              maxLength={512}
              rows={3}
              aria-invalid={!!formErrors?.description}
            />
            <FieldDescription>
              Optional. Tell members what this organization is for.
            </FieldDescription>
            <FieldError>{formErrors?.description}</FieldError>
          </Field>
        </FieldGroup>
      </form>

      <DeleteOrganizationSection
        organization={organization}
        onDeleted={onDeleted}
      />

      <DialogFooter>
        <DialogClose
          render={<Button variant="outline" className="h-11 sm:h-9" />}
        >
          Cancel
        </DialogClose>
        <Button
          type="submit"
          form="edit-organization-form"
          disabled={updateMutation.isPending}
          className="h-11 sm:h-9"
        >
          {updateMutation.isPending ? "Saving..." : "Save changes"}
        </Button>
      </DialogFooter>
    </>
  );
}
