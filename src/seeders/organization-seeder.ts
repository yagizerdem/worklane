import {
  OrganizationModel,
  type OrganizationDocument,
} from "@models/organization-model";
import type { UserDocument } from "@models/user-model";

const organizations = [
  {
    name: "Analytical Engines",
    description: "Building the machines that compute everything.",
    admin: "ada",
    members: ["alan", "grace"],
  },
  {
    name: "Compiler Guild",
    description: "Turning human words into machine instructions.",
    admin: "grace",
    members: ["dennis", "ada", "linus"],
  },
  {
    name: "Kernel Crew",
    description: "Low-level systems and operating system work.",
    admin: "linus",
    members: ["dennis"],
  },
  {
    name: "Apollo Software",
    description: "Flight software for missions that cannot fail.",
    admin: "margaret",
    members: [],
  },
];

export async function seedOrganizations(
  users: UserDocument[],
): Promise<OrganizationDocument[]> {
  await OrganizationModel.deleteMany({});

  const userIdByName = new Map(users.map((user) => [user.displayName, user._id]));
  const getUserId = (displayName: string) => {
    const id = userIdByName.get(displayName);
    if (!id) throw new Error(`Seed user "${displayName}" not found`);
    return id;
  };

  return OrganizationModel.create(
    organizations.map(({ admin, members, ...organization }) => ({
      ...organization,
      adminUser: getUserId(admin),
      members: [admin, ...members].map(getUserId),
    })),
  );
}
