import { Suspense } from "react";
import { AppHeader } from "@app/components/app-header";
import { OrganizationWorkspace } from "@app/organizations/[id]/components/organization-workspace";

export default function OrganizationPage() {
  return (
    <>
      <AppHeader />
      <Suspense>
        <OrganizationWorkspace />
      </Suspense>
    </>
  );
}
