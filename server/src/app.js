
import express from "express";
import cors from "cors";

import auth from "./routes/auth.js";
import attendance from "./routes/attendance.js";
import admin from "./routes/admin.js";

const app = express();

const allowedOrigins = [
  "https://attendance-tracker-proj.netlify.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. server-to-server).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("Blocked by CORS:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    optionsSuccessStatus: 204,
  })
);

app.use(express.json());

app.use("/api/auth", auth);
app.use("/api/attendance", attendance);
app.use("/api/admin", admin);

app.use((err, req, res, next) => {
  console.error("API Error:", err);

  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "Origin not allowed by CORS" });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid id" });
  }

  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: "Bad request" });
  }

  res.status(500).json({ message: "Server error" });
});

export default app;
