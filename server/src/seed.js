import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!MONGO_URI || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Set MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in server/.env");
  process.exit(1);
}

await mongoose.connect(MONGO_URI);
const email = ADMIN_EMAIL.trim().toLowerCase();

// creates the admin, or resets its password to the one in .env
await User.findOneAndUpdate(
  { email },
  {
    name: "Admin",
    role: "admin",
    active: true,
    password: await bcrypt.hash(ADMIN_PASSWORD, 10),
  },
  { upsert: true },
);

console.log(`Admin ready: ${email}`);
await mongoose.disconnect();
