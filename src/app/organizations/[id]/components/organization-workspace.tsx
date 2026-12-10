"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getGroups, getMembers } from "@app/organizations/actions";
import {
  ChatPanel,
  type Conversation,
} from "@app/organizations/[id]/components/chat-panel";
import { LeftBar } from "@app/organizations/[id]/components/left-bar";
import { organizationsQueryKey } from "@app/organizations/organization-requests";
import type { IApiResponse } from "@auxiliary/api-response";
import type { GroupSummary, OrganizationGroups } from "@dtos/group-dtos";
import type { OrganizationSummary } from "@dtos/organization-dtos";
import { api } from "@lib/axios-wrapper";
import { useChat } from "@providers/chat-provider";

type Selection = { kind: Conversation["kind"]; id: string };

const getGroupsQueryKey = (organizationId: string) =>
  [...organizationsQueryKey, organizationId, "groups"] as const;

export function OrganizationWorkspace() {
  const { organizationMembers, setOrganizationMembers } = useChat();
  const { id: organizationId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [selection, setSelection] = useState<Selection | null>(null);

  const groupsQuery = useQuery({
    queryKey: getGroupsQueryKey(organizationId),
    queryFn: async () => {
      const response = await getGroups(organizationId);
      if (!response.isSuccess || !response.data) {
        throw new Error(response.message);
      }
      return response.data;
    },
  });

  const organizationQuery = useQuery({
    queryKey: [...organizationsQueryKey, organizationId, "detail"],
    queryFn: async () => {
      const response = await api.get<IApiResponse<OrganizationSummary>>(
        `/organizations/${organizationId}`,
      );
      return response.data;
    },
  });

  const membersQuery = useQuery({
    queryKey: [...organizationsQueryKey, organizationId, "members"],
    queryFn: async () => {
      const response = await getMembers(organizationId);
      if (!response.isSuccess || !response.data) {
        throw new Error(response.message);
      }
      return response.data;
    },
  });

  const groups = groupsQuery.data?.groups ?? [];
  const isAdmin = groupsQuery.data?.isAdmin ?? false;

  const conversation: Conversation | null = (() => {
    if (selection?.kind === "direct") {
      const member = organizationMembers.find(({ id }) => id === selection.id);
      return member ? { kind: "direct", member } : null;
    }
    if (selection?.kind === "group") {
      const group = groups.find(({ id }) => id === selection.id);
      return group ? { kind: "group", group } : null;
    }
    return null;
  })();

  useEffect(() => {
    if (membersQuery.data) setOrganizationMembers(membersQuery.data);
  }, [membersQuery.data, setOrganizationMembers]);

  function handleGroupCreated(group: GroupSummary) {
    queryClient.setQueryData<OrganizationGroups>(
      getGroupsQueryKey(organizationId),
      (current) =>
        current && {
          ...current,
          groups: [...current.groups, group].sort((a, b) =>
            a.name.localeCompare(b.name),
          ),
        },
    );
    setSelection({ kind: "group", id: group.id });
  }

  function handleGroupUpdated(group: GroupSummary) {
    queryClient.setQueryData<OrganizationGroups>(
      getGroupsQueryKey(organizationId),
      (current) =>
        current && {
          ...current,
          groups: current.groups
            .map((current) => (current.id === group.id ? group : current))
            .sort((a, b) => a.name.localeCompare(b.name)),
        },
    );
  }

  return (
    <main className="flex h-[calc(100dvh-4rem-env(safe-area-inset-top))] min-h-0 overflow-hidden">
      <LeftBar
        organization={organizationQuery.data ?? null}
        organizationId={organizationId}
        groups={groups}
        isAdmin={isAdmin}
        selection={conversation ? selection : null}
        onSelect={setSelection}
        onGroupCreated={handleGroupCreated}
      />
      <ChatPanel
        organizationId={organizationId}
        conversation={conversation}
        isAdmin={isAdmin}
        onBack={() => setSelection(null)}
        onGroupUpdated={handleGroupUpdated}
      />
    </main>
  );
}
