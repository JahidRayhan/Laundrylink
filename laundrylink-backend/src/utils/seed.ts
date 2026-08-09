// Run with: npm run seed
// Bootstraps a Super Admin account, default platform config, and a few
// sample delivery zones so the API is demo-able immediately after setup.
import dotenv from "dotenv";
dotenv.config();

import { connectDB } from "../config/db";
import { User } from "../models/User";
import { PlatformConfig } from "../models/PlatformConfig";
import { DeliveryZone } from "../models/DeliveryZone";
import { ROLES, DIFFICULTY_TIER } from "../config/constants";
import mongoose from "mongoose";

const run = async () => {
  await connectDB();

  const email = process.env.SUPER_ADMIN_EMAIL || "superadmin@laundrylink.com";
  const password = process.env.SUPER_ADMIN_PASSWORD || "ChangeMe123!";

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Super Admin already exists: ${email}`);
  } else {
    await User.create({
      fullName: "Platform Super Admin",
      email,
      phone: "0100000000",
      password,
      role: ROLES.SUPER_ADMIN,
    });
    console.log(`Super Admin created: ${email} / ${password}`);
  }

  const configExists = await PlatformConfig.findOne();
  if (!configExists) {
    await PlatformConfig.create({});
    console.log("Default platform config created.");
  }

  const zoneCount = await DeliveryZone.countDocuments();
  if (zoneCount === 0) {
    await DeliveryZone.insertMany([
      { zoneName: "Zindabazar", difficultyTier: DIFFICULTY_TIER.EASY, baseCharge: 60, partnerPayout: 40 },
      { zoneName: "Shahjalal Upashahar", difficultyTier: DIFFICULTY_TIER.MEDIUM, baseCharge: 90, partnerPayout: 60 },
      { zoneName: "Airport Road", difficultyTier: DIFFICULTY_TIER.HARD, baseCharge: 130, partnerPayout: 90 },
    ]);
    console.log("Sample delivery zones created.");
  }

  await mongoose.disconnect();
  console.log("Seeding complete.");
};

run().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
