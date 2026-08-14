import { Router } from "express";
import { User } from "../models/User.js";
import { PG } from "../models/PG.js";
import { Enquiry } from "../models/Enquiry.js";
import { protect, allow } from "../middleware/auth.js";

const router = Router();

router.use(protect, allow("admin"));

router.get("/stats", async (_req, res) => {
  const [seekers, managers, pgs, pending, enquiries] = await Promise.all([
    User.countDocuments({ role: "seeker" }),
    User.countDocuments({ role: "manager" }),
    PG.countDocuments(),
    PG.countDocuments({ status: "pending" }),
    Enquiry.countDocuments(),
  ]);
  res.json({ seekers, managers, pgs, pending, enquiries });
});

router.get("/users", async (req, res) => {
  const role = req.query.role;
  const filter = role ? { role } : { role: { $ne: "admin" } };
  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ users: users.map((u) => u.toSafeJSON()) });
});

router.patch("/users/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") {
    return res.status(404).json({ message: "User not found" });
  }
  if (req.body.role && ["seeker", "manager"].includes(req.body.role)) {
    user.role = req.body.role;
  }
  await user.save();
  res.json({ user: user.toSafeJSON() });
});

router.delete("/users/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") {
    return res.status(404).json({ message: "User not found" });
  }
  await PG.deleteMany({ manager: user._id });
  await Enquiry.deleteMany({ seeker: user._id });
  await user.deleteOne();
  res.json({ ok: true });
});

router.get("/pgs", async (req, res) => {
  const status = req.query.status;
  const filter = status ? { status } : {};
  const pgs = await PG.find(filter).populate("manager", "name email phone").sort({ createdAt: -1 });
  res.json({ pgs });
});

router.patch("/pgs/:id/status", async (req, res) => {
  const pg = await PG.findById(req.params.id);
  if (!pg) return res.status(404).json({ message: "PG not found" });
  const { status, rejectReason } = req.body;
  if (!["approved", "rejected", "pending"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  pg.status = status;
  pg.rejectReason = status === "rejected" ? rejectReason || "Does not meet listing standards" : "";
  await pg.save();
  res.json({ pg });
});

export default router;
