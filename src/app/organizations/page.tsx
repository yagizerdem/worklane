import type { Metadata } from "next";
import { Suspense } from "react";
import { AppHeader } from "@app/components/app-header";
import { CreateOrganizationButton } from "@app/organizations/components/create-organization-button";
import { OrganizationBrowser } from "@app/organizations/components/organization-browser";
import { OrganizationListSkeleton } from "@app/organizations/components/organization-list-skeleton";

export const metadata: Metadata = {
  title: "Organizations",
};

export default function OrganizationsPage() {
  return (
    <>
      <AppHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:gap-8 sm:px-6 sm:pt-10 sm:pb-12">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Organizations
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Teams you work with on Worklane.
            </p>
          </div>
          <CreateOrganizationButton className="hidden sm:inline-flex" />
        </div>
        <Suspense fallback={<OrganizationListSkeleton />}>
          <OrganizationBrowser />
        </Suspense>
      </main>
    </>
  );
}
