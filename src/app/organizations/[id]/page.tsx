"use client";

import { AppHeader } from "@app/components/app-header";
import { useChat } from "@providers/chat-provider";
import { useParams } from "next/navigation";
import { getMembers } from "@app/organizations/actions";
import { useEffect } from "react";
import { LeftBar } from "@app/organizations/[id]/components/left-bar";

export default function OrganizationPage({
  params,
}: PageProps<"/organizations/[id]">) {
  const { streamChat, setOrganizationMembers } = useChat();
  const { id: organizationId } = useParams<{ id: string }>();

  useEffect(() => {
    async function fetchMembers() {
      const response = await getMembers(organizationId);
      if (response.isSuccess && response.data) {
        setOrganizationMembers(response.data);
      }
    }
    fetchMembers();
  }, [organizationId, setOrganizationMembers]);

  return (
    <>
      <AppHeader />
      <main className="flex h-[calc(100dvh-4rem-env(safe-area-inset-top))] min-h-0 overflow-hidden">
        <LeftBar />
      </main>
    </>
  );
}
