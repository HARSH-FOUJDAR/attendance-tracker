import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
  console.error("Set MONGO_URI and JWT_SECRET in server/.env");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
