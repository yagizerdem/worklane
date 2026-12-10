"use client";

import { SearchIcon } from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@components/ui/avatar";
import { Checkbox } from "@components/ui/checkbox";
import { FieldError, FieldLegend, FieldSet } from "@components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@components/ui/input-group";
import type { OrganizationMemeber } from "@dtos/organization-dtos";
import { getProfileImageUrl } from "@lib/profile-image";

type MemberPickerProps = {
  members: OrganizationMemeber[];
  selectedMemberIds: Set<string>;
  onSelectedMemberIdsChange: (selectedMemberIds: Set<string>) => void;
  error?: string;
};

export function MemberPicker({
  members,
  selectedMemberIds,
  onSelectedMemberIdsChange,
  error,
}: MemberPickerProps) {
  const [memberSearch, setMemberSearch] = useState("");

  const memberQuery = memberSearch.trim().toLowerCase();
  const filteredMembers = members.filter((member) =>
    [member.firstName, member.lastName, member.displayName].some((value) =>
      value.toLowerCase().includes(memberQuery),
    ),
  );

  function toggleMember(memberId: string, checked: boolean) {
    const next = new Set(selectedMemberIds);
    if (checked) next.add(memberId);
    else next.delete(memberId);
    onSelectedMemberIdsChange(next);
  }

  return (
    <FieldSet data-invalid={!!error}>
      <FieldLegend variant="label">
        Members · {selectedMemberIds.size} selected
      </FieldLegend>
      {members.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Invite people to the organization to add them to groups.
        </p>
      ) : (
        <>
          <InputGroup className="h-11 rounded-full bg-muted sm:h-9">
            <InputGroupAddon>
              <SearchIcon />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              placeholder="Filter members"
              aria-label="Filter members"
              value={memberSearch}
              onChange={(event) => setMemberSearch(event.target.value)}
            />
          </InputGroup>
          {filteredMembers.length === 0 ? (
            <p className="py-3 text-center text-sm text-muted-foreground">
              No members match &ldquo;{memberSearch.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="-mx-2 flex max-h-72 flex-col overflow-y-auto">
              {filteredMembers.map((member) => (
                <li key={member.id}>
                  <MemberOption
                    member={member}
                    checked={selectedMemberIds.has(member.id)}
                    onCheckedChange={(checked) =>
                      toggleMember(member.id, checked)
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <FieldError>{error}</FieldError>
    </FieldSet>
  );
}

type MemberOptionProps = {
  member: OrganizationMemeber;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

function MemberOption({ member, checked, onCheckedChange }: MemberOptionProps) {
  const checkboxId = `group-member-${member.id}`;
  const initials = `${member.firstName[0] ?? ""}${member.lastName[0] ?? ""}`;
  const profileImageUrl = getProfileImageUrl(member);

  return (
    <label
      htmlFor={checkboxId}
      className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/60"
    >
      <Checkbox
        id={checkboxId}
        checked={checked}
        onCheckedChange={onCheckedChange}
      />
      <Avatar className="size-8 shrink-0">
        {profileImageUrl && <AvatarImage src={profileImageUrl} alt="" />}
        <AvatarFallback className="text-xs uppercase">
          {initials}
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1 truncate text-sm">
        {member.firstName} {member.lastName}
        <span className="text-muted-foreground"> @{member.displayName}</span>
      </span>
    </label>
  );
}
