"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImageUpIcon, LayersIcon, LogOutIcon, UserPenIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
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
  FieldGroup,
  FieldLabel,
} from "@components/ui/field";
import { Input } from "@components/ui/input";
import { Skeleton } from "@components/ui/skeleton";
import { api, type ApiErrorResponse } from "@lib/axios-wrapper";
import { useAuth } from "@providers/auth-provider";
import { ThemeToggle } from "@app/components/theme-toggle";
import { authUserQueryKey, useAuthUser } from "@app/hooks/use-auth-user";

export function AppHeader() {
  const queryClient = useQueryClient();
  const { setAuthUser } = useAuth();
  const { authUser, isLoading } = useAuthUser();
  const [isUpdateUserOpen, setIsUpdateUserOpen] = useState(false);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!profileImagePreview) return;
    return () => URL.revokeObjectURL(profileImagePreview);
  }, [profileImagePreview]);

  function handleUpdateUserOpenChange(open: boolean) {
    setIsUpdateUserOpen(open);
    if (!open) setProfileImagePreview(null);
  }

  function handleProfileImageChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    setProfileImagePreview(file ? URL.createObjectURL(file) : null);
  }

  function handleUpdateUserSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
                <Avatar>
                  <AvatarFallback className="uppercase">
                    {initials}
                  </AvatarFallback>
                </Avatar>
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
            <form id="update-user-form" onSubmit={handleUpdateUserSubmit}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="profileImage">
                    Profile picture
                  </FieldLabel>
                  <div className="flex items-center gap-4">
                    <Avatar className="size-16">
                      {profileImagePreview && (
                        <AvatarImage src={profileImagePreview} alt="" />
                      )}
                      <AvatarFallback className="text-lg uppercase">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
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
                      className="h-11 sm:h-9"
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="updateLastName">Last name</FieldLabel>
                    <Input
                      id="updateLastName"
                      name="lastName"
                      autoComplete="family-name"
                      maxLength={64}
                      defaultValue={authUser.lastName}
                      className="h-11 sm:h-9"
                    />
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
                    className="h-11 sm:h-9"
                  />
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
              >
                Save changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </header>
  );
}
