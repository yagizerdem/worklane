"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  ChevronDownIcon,
  ImageUpIcon,
  LayersIcon,
  LogOutIcon,
  UserPenIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { IApiResponse } from "@auxiliary/api-response";
import { AppError, type FormErrors } from "@auxiliary/errors";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@components/ui/dropdown-menu";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@components/ui/field";
import { Input } from "@components/ui/input";
import { Skeleton } from "@components/ui/skeleton";
import {
  createUpdateUserSchema,
  type AuthUser,
  type UpdateUserDto,
} from "@dtos/auth-dtos";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { getProfileImageUrl } from "@lib/profile-image";
import { validate } from "@lib/utils";
import { useAuth } from "@providers/auth-provider";
import { ThemeToggle } from "@app/components/theme-toggle";
import { authUserQueryKey, useAuthUser } from "@hooks/use-auth-user";

const updateUserSchema = createUpdateUserSchema();

export function AppHeader() {
  const queryClient = useQueryClient();
  const { setAuthUser } = useAuth();
  const { authUser, isLoading } = useAuthUser();
  const [isUpdateUserOpen, setIsUpdateUserOpen] = useState(false);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  );
  const [formErrors, setFormErrors] = useState<FormErrors | null>(null);

  useEffect(() => {
    if (!profileImagePreview) return;
    return () => URL.revokeObjectURL(profileImagePreview);
  }, [profileImagePreview]);

  function handleUpdateUserOpenChange(open: boolean) {
    setIsUpdateUserOpen(open);
    if (!open) {
      setProfileImagePreview(null);
      setFormErrors(null);
    }
  }

  function handleProfileImageChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    setProfileImagePreview(file ? URL.createObjectURL(file) : null);
  }

  const updateUserMutation = useMutation<
    IApiResponse<AuthUser>,
    ApiErrorResponse,
    UpdateUserDto
  >({
    mutationFn: (dto) =>
      api.patch<IApiResponse<AuthUser>, UpdateUserDto>(
        "/auth/update-user",
        dto,
      ),
  });

  const uploadProfileImageMutation = useMutation<
    IApiResponse<AuthUser>,
    ApiErrorResponse,
    { userId: string; profileImage: File }
  >({
    mutationFn: ({ userId, profileImage }) => {
      const formData = new FormData();
      formData.append("profileImage", profileImage);
      return api.put<IApiResponse<AuthUser>, FormData>(
        `/users/${userId}/profile-image`,
        formData,
      );
    },
  });

  const isSavingProfile =
    updateUserMutation.isPending || uploadProfileImageMutation.isPending;

  function applyAuthUserResponse(response: IApiResponse<AuthUser>) {
    setAuthUser(response.data);
    queryClient.setQueryData(authUserQueryKey, response);
  }

  async function handleUpdateUserSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setFormErrors(null);

    try {
      const dto = await validate(
        updateUserSchema,
        {
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          displayName: String(formData.get("displayName") ?? ""),
        },
        "Please fix the errors in the form.",
      );
      const userResponse = await updateUserMutation.mutateAsync(dto);
      applyAuthUserResponse(userResponse);

      const profileImage = formData.get("profileImage");
      if (profileImage instanceof File && profileImage.size > 0) {
        const imageResponse = await uploadProfileImageMutation.mutateAsync({
          userId: userResponse.data.id,
          profileImage,
        });
        applyAuthUserResponse(imageResponse);
      }

      handleUpdateUserOpenChange(false);
      toast.success("Profile updated");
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

  const signOutMutation = useMutation<unknown, ApiErrorResponse>({
    mutationFn: () => api.post("/auth/signout"),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: authUserQueryKey });
      setAuthUser(null);
    },
    onError: (error) => {
      toast.error(error.response?.data.message ?? error.message);
    },
  });

  const initials = authUser
    ? `${authUser.firstName[0] ?? ""}${authUser.lastName[0] ?? ""}`
    : "";
  const profileImageUrl = authUser ? getProfileImageUrl(authUser) : undefined;

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="Worklane home"
          className="flex min-h-11 items-center gap-2 rounded-md font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <LayersIcon className="size-4" />
          </span>
          <span className="text-base sm:text-lg">Worklane</span>
        </Link>

        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
          {isLoading ? (
            <Skeleton className="size-11 rounded-full sm:size-9" />
          ) : authUser ? (
            <div className="flex items-center">
              <ProfileImageViewer
                src={profileImageUrl}
                name={`${authUser.firstName} ${authUser.lastName}`}
                className="grid size-11 place-items-center sm:size-9"
              >
                <Avatar>
                  {profileImageUrl && (
                    <AvatarImage src={profileImageUrl} alt="" />
                  )}
                  <AvatarFallback className="uppercase">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </ProfileImageViewer>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Open profile menu"
                      className="size-11 rounded-full sm:size-9"
                    />
                  }
                >
                  <ChevronDownIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5">
                      <span className="truncate text-sm text-foreground">
                        {authUser.firstName} {authUser.lastName}
                      </span>
                      <span className="truncate font-normal">
                        @{authUser.displayName}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="min-h-11 sm:min-h-8"
                    onClick={() => setIsUpdateUserOpen(true)}
                  >
                    <UserPenIcon />
                    Update user
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    className="min-h-11 sm:min-h-8"
                    disabled={signOutMutation.isPending}
                    onClick={() => signOutMutation.mutate()}
                  >
                    <LogOutIcon />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <>
              <Link
                href="/auth/login"
                className={buttonVariants({
                  variant: "ghost",
                  className: "h-11 px-3 sm:h-9",
                })}
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className={buttonVariants({
                  className: "hidden h-11 px-3 sm:inline-flex sm:h-9",
                })}
              >
                Sign up
              </Link>
            </>
          )}

          <ThemeToggle className="size-11 sm:size-9" />
        </nav>
      </div>
      {authUser && (
        <Dialog
          open={isUpdateUserOpen}
          onOpenChange={handleUpdateUserOpenChange}
        >
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Update user</DialogTitle>
              <DialogDescription>
                Change your profile picture and account details.
              </DialogDescription>
            </DialogHeader>
            <form
              id="update-user-form"
              onSubmit={handleUpdateUserSubmit}
              noValidate
            >
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="profileImage">
                    Profile picture
                  </FieldLabel>
                  <div className="flex items-center gap-4">
                    <ProfileImageViewer
                      src={profileImagePreview ?? profileImageUrl}
                      name={`${authUser.firstName} ${authUser.lastName}`}
                    >
                      <Avatar className="size-16">
                        {(profileImagePreview ?? profileImageUrl) && (
                          <AvatarImage
                            src={profileImagePreview ?? profileImageUrl}
                            alt=""
                          />
                        )}
                        <AvatarFallback className="text-lg uppercase">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                    </ProfileImageViewer>
                    <label
                      htmlFor="profileImage"
                      className={buttonVariants({
                        variant: "outline",
                        className: "h-11 cursor-pointer sm:h-9",
                      })}
                    >
                      <ImageUpIcon />
                      Choose image
                    </label>
                    <input
                      id="profileImage"
                      name="profileImage"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={handleProfileImageChange}
                    />
                  </div>
                  <FieldDescription>PNG, JPEG or WebP.</FieldDescription>
                  <FieldError>{formErrors?.profileImage}</FieldError>
                </Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="updateFirstName">
                      First name
                    </FieldLabel>
                    <Input
                      id="updateFirstName"
                      name="firstName"
                      autoComplete="given-name"
                      maxLength={64}
                      defaultValue={authUser.firstName}
                      aria-invalid={!!formErrors?.firstName}
                      className="h-11 sm:h-9"
                    />
                    <FieldError>{formErrors?.firstName}</FieldError>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="updateLastName">Last name</FieldLabel>
                    <Input
                      id="updateLastName"
                      name="lastName"
                      autoComplete="family-name"
                      maxLength={64}
                      defaultValue={authUser.lastName}
                      aria-invalid={!!formErrors?.lastName}
                      className="h-11 sm:h-9"
                    />
                    <FieldError>{formErrors?.lastName}</FieldError>
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="updateDisplayName">
                    Display name
                  </FieldLabel>
                  <Input
                    id="updateDisplayName"
                    name="displayName"
                    autoComplete="username"
                    maxLength={64}
                    defaultValue={authUser.displayName}
                    aria-invalid={!!formErrors?.displayName}
                    className="h-11 sm:h-9"
                  />
                  <FieldError>{formErrors?.displayName}</FieldError>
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
                form="update-user-form"
                className="h-11 sm:h-9"
                disabled={isSavingProfile}
              >
                {isSavingProfile ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </header>
  );
}
