"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ImageUpIcon, PlusIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
import { OrganizationMonogram } from "@app/organizations/components/organization-monogram";
import {
  organizationsQueryKey,
  uploadOrganizationImage,
} from "@app/organizations/organization-requests";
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
import { cn, validate } from "@lib/utils";

const createOrganizationSchema = createCreateOrganizationSchema();

type CreateOrganizationButtonProps = {
  variant?: "inline" | "floating";
  className?: string;
};

export function CreateOrganizationButton({
  variant = "inline",
  className,
}: CreateOrganizationButtonProps) {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (!imagePreview) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const createOrganizationMutation = useMutation<
    IApiResponse<OrganizationSummary>,
    ApiErrorResponse,
    CreateOrganizationDto
  >({
    mutationFn: (dto) =>
      api.post<IApiResponse<OrganizationSummary>, CreateOrganizationDto>(
        "/organizations",
        dto,
      ),
  });

  function handleOpenChange(open: boolean) {
    setIsOpen(open);
    if (!open) {
      setFormErrors(null);
      setImagePreview(null);
    }
  }

  function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0];
    setImagePreview(image ? URL.createObjectURL(image) : null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFormErrors(null);

    try {
      const dto = await validate(
        createOrganizationSchema,
        {
          name: String(formData.get("name") ?? ""),
          description: String(formData.get("description") ?? ""),
        },
        "Please fix the errors in the form.",
      );
      const response = await createOrganizationMutation.mutateAsync(dto);
      const image = formData.get("image");
      if (image instanceof File && image.size > 0) {
        await uploadOrganizationImage(response.data.id, image).catch(() =>
          toast.error("Organization created, but the photo was not uploaded."),
        );
      }
      handleOpenChange(false);
      toast.success(`${response.data.name} created`);
      queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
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
      {variant === "floating" ? (
        <Button
          onClick={() => setIsOpen(true)}
          className={cn(
            "fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 h-14 gap-2 rounded-full px-5 text-base shadow-lg shadow-primary/20 sm:hidden",
            className,
          )}
        >
          <PlusIcon className="size-5" />
          New organization
        </Button>
      ) : (
        <Button
          onClick={() => setIsOpen(true)}
          className={cn("h-11 gap-2 px-4 sm:h-9", className)}
        >
          <PlusIcon />
          New organization
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New organization</DialogTitle>
            <DialogDescription>
              Create an organization for your team. You will be its admin.
            </DialogDescription>
          </DialogHeader>
          <form
            id="create-organization-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="organizationImage">Photo</FieldLabel>
                <div className="flex items-center gap-4">
                  <OrganizationMonogram
                    id="new-organization"
                    name="New organization"
                    imageUrl={imagePreview}
                    className="size-16 rounded-2xl"
                  />
                  <label
                    htmlFor="organizationImage"
                    className={buttonVariants({
                      variant: "outline",
                      className: "h-11 cursor-pointer sm:h-9",
                    })}
                  >
                    <ImageUpIcon />
                    Choose photo
                  </label>
                  <input
                    id="organizationImage"
                    name="image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={handleImageChange}
                  />
                </div>
                <FieldDescription>
                  Optional. PNG, JPEG or WebP, up to 2 MB.
                </FieldDescription>
              </Field>
              <Field data-invalid={!!formErrors?.name}>
                <FieldLabel htmlFor="organizationName">Name</FieldLabel>
                <Input
                  id="organizationName"
                  name="name"
                  maxLength={64}
                  autoComplete="organization"
                  aria-invalid={!!formErrors?.name}
                  className="h-11 sm:h-9"
                  required
                />
                <FieldError>{formErrors?.name}</FieldError>
              </Field>
              <Field data-invalid={!!formErrors?.description}>
                <FieldLabel htmlFor="organizationDescription">
                  Description
                </FieldLabel>
                <Textarea
                  id="organizationDescription"
                  name="description"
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
          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" className="h-11 sm:h-9" />}
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              form="create-organization-form"
              disabled={createOrganizationMutation.isPending}
              className="h-11 sm:h-9"
            >
              {createOrganizationMutation.isPending
                ? "Creating..."
                : "Create organization"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
