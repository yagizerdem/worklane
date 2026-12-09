"use client";

import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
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
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);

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
    if (!open) setFormErrors(null);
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
      handleOpenChange(false);
      toast.success(`${response.data.name} created`);
      router.refresh();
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
