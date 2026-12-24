import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Attendance from "../models/Attendance.js";
import { protect, adminOnly } from "../middleware/auth.js";
import { dayKey, clock } from "../utils/time.js";

const router = Router();
router.use(protect, adminOnly);

const validDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d);

router.get("/employees", async (req, res) => {
  res.json(await User.find({ role: "employee" }).sort("name"));
});

router.post("/employees", async (req, res) => {
  const { name, email, password, department } = req.body ?? {};
  if (![name, email, password].every((v) => typeof v === "string" && v.trim()))
    return res
      .status(400)
      .json({ message: "Name, email and password are required" });
  if (password.length < 8)
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters" });
  try {
    const user = await User.create({
      name,
      email,
      department,
      password: await bcrypt.hash(password, 10),
    });
    const { password: _, ...safe } = user.toObject();
    res.status(201).json(safe);
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: "Email already exists" });
    throw err;
  }
});

// activate / deactivate (history is kept)
router.patch("/employees/:id", async (req, res) => {
  const user = await User.findOneAndUpdate(
    { _id: req.params.id, role: "employee" },
    { active: Boolean(req.body?.active) },
    { returnDocument: "after" },
  );
  if (!user) return res.status(404).json({ message: "Employee not found" });
  res.json(user);
});

// who is present / absent on a given day
router.get("/daily", async (req, res) => {
  const date = validDate(req.query.date) ? req.query.date : dayKey();
  const [employees, records] = await Promise.all([
    User.find({ role: "employee" }).sort("name"),
    Attendance.find({ date }),
  ]);
  const byUser = new Map(records.map((r) => [String(r.user), r]));
  const rows = employees
    .filter(
      (e) => byUser.has(e.id) || (e.active && dayKey(e.createdAt) <= date),
    )
    .map((e) => {
      const r = byUser.get(e.id);
      return {
        id: e.id,
        name: e.name,
        department: e.department,
        status: r ? (r.late ? "Late" : "Present") : "Absent",
        checkIn: r?.checkIn,
        checkOut: r?.checkOut,
        hours: r?.hours ?? 0,
      };
    });
  const count = (s) => rows.filter((r) => r.status === s).length;
  res.json({
    date,
    summary: {
      total: rows.length,
      present: count("Present"),
      late: count("Late"),
      absent: count("Absent"),
    },
    rows,
  });
});

// CSV for a month: ?month=YYYY-MM
router.get("/export", async (req, res) => {
  const month = /^\d{4}-\d{2}$/.test(req.query.month)
    ? req.query.month
    : dayKey().slice(0, 7);
  const records = await Attendance.find({ date: { $regex: `^${month}` } })
    .populate("user", "name email department")
    .sort("date");
  // quote every cell and neutralise spreadsheet formulas
  const cell = (v = "") => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replaceAll('"', '""')}"`;
  };
  const lines = [
    [
      "Date",
      "Name",
      "Email",
      "Department",
      "Check in",
      "Check out",
      "Hours",
      "Late",
    ],
  ];
  for (const r of records)
    lines.push([
      r.date,
      r.user?.name,
      r.user?.email,
      r.user?.department,
      clock(r.checkIn),
      r.checkOut ? clock(r.checkOut) : "",
      r.hours,
      r.late ? "Yes" : "No",
    ]);
  res
    .attachment(`attendance-${month}.csv`)
    .type("text/csv")
    .send(lines.map((l) => l.map(cell).join(",")).join("\n"));
});

export default router;
