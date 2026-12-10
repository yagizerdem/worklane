type ProfileImageOwner = {
  id: string;
  updatedAt: string | Date;
  profileImage: { mimeType: string };
};

function getVersionedImageUrl(
  path: string,
  owner: ProfileImageOwner,
  origin: string,
): string | undefined {
  if (!owner.profileImage.mimeType) return undefined;

  const version = new Date(owner.updatedAt).getTime();
  return `${origin}${path}?v=${version}`;
}

export function getProfileImageUrl(
  owner: ProfileImageOwner,
  origin = "",
): string | undefined {
  return getVersionedImageUrl(
    `/api/users/${owner.id}/profile-image`,
    owner,
    origin,
  );
}

export function getGroupImageUrl(
  group: ProfileImageOwner,
  origin = "",
): string | undefined {
  return getVersionedImageUrl(
    `/api/organizations/groups/${group.id}/image`,
    group,
    origin,
  );
}

export function getOrganizationImageUrl(
  organization: ProfileImageOwner,
  origin = "",
): string | undefined {
  return getVersionedImageUrl(
    `/api/organizations/${organization.id}/image`,
    organization,
    origin,
  );
}
