import { Router } from "express";
import { Enquiry } from "../models/Enquiry.js";
import { PG } from "../models/PG.js";
import { protect, allow } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, allow("seeker"), async (req, res) => {
  const { pgId, message, phone } = req.body;
  const pg = await PG.findById(pgId);
  if (!pg || pg.status !== "approved") {
    return res.status(404).json({ message: "PG not found" });
  }
  const enquiry = await Enquiry.create({
    seeker: req.user._id,
    pg: pgId,
    message,
    phone: phone || req.user.phone,
  });
  res.status(201).json({ enquiry });
});

router.get("/mine", protect, allow("seeker"), async (req, res) => {
  const enquiries = await Enquiry.find({ seeker: req.user._id })
    .populate("pg", "name area photos")
    .sort({ createdAt: -1 });
  res.json({ enquiries });
});

router.get("/inbox", protect, allow("manager"), async (req, res) => {
  const listings = await PG.find({ manager: req.user._id }).select("_id");
  const ids = listings.map((p) => p._id);
  const enquiries = await Enquiry.find({ pg: { $in: ids } })
    .populate("seeker", "name email phone")
    .populate("pg", "name area")
    .sort({ createdAt: -1 });
  res.json({ enquiries });
});

router.patch("/:id/status", protect, allow("manager"), async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).populate("pg");
  if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });
  if (String(enquiry.pg.manager) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not your enquiry" });
  }
  enquiry.status = req.body.status || enquiry.status;
  await enquiry.save();
  res.json({ enquiry });
});

export default router;
