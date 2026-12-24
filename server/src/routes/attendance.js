import { Router } from "express";
import Attendance from "../models/Attendance.js";
import { protect } from "../middleware/auth.js";
import { dayKey, isLate, hoursBetween } from "../utils/time.js";

const router = Router();
router.use(protect);

router.post("/check-in", async (req, res) => {
  const now = new Date();
  try {
    const record = await Attendance.create({
      user: req.user.id,
      date: dayKey(now),
      checkIn: now,
      late: isLate(now),
    });
    res.status(201).json(record);
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: "Already checked in today" });
    throw err;
  }
});

router.post("/check-out", async (req, res) => {
  const now = new Date();
  const record = await Attendance.findOne({
    user: req.user.id,
    date: dayKey(now),
  });
  if (!record)
    return res.status(400).json({ message: "You have not checked in today" });
  if (record.checkOut)
    return res.status(409).json({ message: "Already checked out today" });
  record.checkOut = now;
  record.hours = hoursBetween(record.checkIn, now);
  await record.save();
  res.json(record);
});

// ?month=YYYY-MM
router.get("/me", async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(req.query.month)
    ? req.query.month
    : dayKey().slice(0, 7);
  const records = await Attendance.find({
    user: req.user.id,
    date: { $regex: `^${month}` },
  }).sort("-date");
  const today = await Attendance.findOne({ user: req.user.id, date: dayKey() });
  res.json({ today, records });
});

export default router;
