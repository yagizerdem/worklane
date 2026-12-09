import mongoose from "mongoose";
import { connectDB } from "@lib/db";
import { seedOrganizations } from "@seeders/organization-seeder";
import { seedPassword, seedUsers } from "@seeders/user-seeder";

async function seed() {
  if (process.env.APP_ENV === "production") {
    throw new Error("Seeders must not run in production");
  }

  await connectDB();

  const users = await seedUsers();
  console.log(`Seeded ${users.length} users (password: ${seedPassword})`);

  const organizations = await seedOrganizations(users);
  console.log(`Seeded ${organizations.length} organizations`);
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
