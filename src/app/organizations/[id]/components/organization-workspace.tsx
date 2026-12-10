"use client";

import { useChat } from "@providers/chat-provider";
import { useParams } from "next/navigation";
import { getMembers } from "@app/organizations/actions";
import { useEffect, useState } from "react";
import { LeftBar } from "@app/organizations/[id]/components/left-bar";
import { ChatPanel } from "@app/organizations/[id]/components/chat-panel";

export function OrganizationWorkspace() {
  const { organizationMembers, setOrganizationMembers } = useChat();
  const { id: organizationId } = useParams<{ id: string }>();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(
    null,
  );

  const selectedMember =
    organizationMembers.find((member) => member.id === selectedMemberId) ??
    null;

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
    <main className="flex h-[calc(100dvh-4rem-env(safe-area-inset-top))] min-h-0 overflow-hidden">
      <LeftBar
        selectedMemberId={selectedMember?.id ?? null}
        onSelectMember={setSelectedMemberId}
      />
      <ChatPanel
        organizationId={organizationId}
        member={selectedMember}
        onBack={() => setSelectedMemberId(null)}
      />
    </main>
  );
}
