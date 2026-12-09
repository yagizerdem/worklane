import { hashPassword } from "@lib/password";
import { UserModel, type UserDocument } from "@models/user-model";

export const seedPassword = "password123";

const users = [
  { firstName: "Ada", lastName: "Lovelace", displayName: "ada" },
  { firstName: "Alan", lastName: "Turing", displayName: "alan" },
  { firstName: "Grace", lastName: "Hopper", displayName: "grace" },
  { firstName: "Linus", lastName: "Torvalds", displayName: "linus" },
  { firstName: "Margaret", lastName: "Hamilton", displayName: "margaret" },
  { firstName: "Dennis", lastName: "Ritchie", displayName: "dennis" },
];

export async function seedUsers(): Promise<UserDocument[]> {
  await UserModel.deleteMany({});

  const passwordHash = await hashPassword(seedPassword);
  return UserModel.create(users.map((user) => ({ ...user, passwordHash })));
}
