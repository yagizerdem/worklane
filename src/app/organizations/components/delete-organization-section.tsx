"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import {
  getErrorBody,
  organizationsQueryKey,
} from "@app/organizations/organization-requests";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@components/ui/alert-dialog";
import { Button } from "@components/ui/button";
import { Field, FieldLabel } from "@components/ui/field";
import { Input } from "@components/ui/input";
import type { OrganizationSummary } from "@dtos/organization-dtos";
import { api } from "@lib/axios-wrapper";

type DeleteOrganizationSectionProps = {
  organization: OrganizationSummary;
  onDeleted: () => void;
};

export function DeleteOrganizationSection({
  organization,
  onDeleted,
}: DeleteOrganizationSectionProps) {
  const queryClient = useQueryClient();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  const deleteMutation = useMutation({
    mutationFn: () =>
      api.delete<IApiResponse<{ id: string }>>(
        `/organizations/${organization.id}`,
      ),
    onSuccess: () => {
      toast.success(`${organization.name} deleted`);
      setIsConfirmOpen(false);
      queryClient.removeQueries({
        queryKey: [...organizationsQueryKey, organization.id],
      });
      queryClient.invalidateQueries({ queryKey: organizationsQueryKey });
      onDeleted();
    },
    onError: (error) => {
      toast.error(
        getErrorBody(error)?.message ?? "Could not delete the organization.",
      );
    },
  });

  return (
    <section
      aria-labelledby="delete-organization-heading"
      className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4"
    >
      <div className="flex flex-col gap-1">
        <h3
          id="delete-organization-heading"
          className="text-sm font-medium text-destructive"
        >
          Delete organization
        </h3>
        <p className="text-sm text-muted-foreground">
          This permanently deletes the organization, its groups and all of its
          conversations.
        </p>
      </div>
      <Button
        type="button"
        variant="destructive"
        className="h-11 gap-2 self-start sm:h-9"
        onClick={() => {
          setConfirmation("");
          setIsConfirmOpen(true);
        }}
      >
        <Trash2Icon />
        Delete organization
      </Button>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {organization.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Every group, direct message and member link in this organization
              will be deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Field>
            <FieldLabel htmlFor="deleteOrganizationConfirmation">
              Type <strong>{organization.name}</strong> to confirm
            </FieldLabel>
            <Input
              id="deleteOrganizationConfirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              className="h-11 sm:h-9"
            />
          </Field>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-11 sm:h-9">
              Cancel
            </AlertDialogCancel>
            <Button
              variant="destructive"
              className="h-11 sm:h-9"
              disabled={
                confirmation.trim() !== organization.name ||
                deleteMutation.isPending
              }
              onClick={() => deleteMutation.mutate()}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
