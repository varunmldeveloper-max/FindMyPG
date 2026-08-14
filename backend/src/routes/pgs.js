import { Router } from "express";
import { PG } from "../models/PG.js";
import { User } from "../models/User.js";
import { protect, allow, optionalAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

function parseRooms(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function parseAmenities(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    /* plain comma list */
  }
  return String(raw)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function applyPgFields(pg, body, files) {
  const fields = [
    "name",
    "description",
    "area",
    "address",
    "city",
    "gender",
    "foodType",
    "foodNotes",
  ];
  for (const key of fields) {
    if (body[key] !== undefined) pg[key] = body[key];
  }
  if (body.lat !== undefined) pg.lat = Number(body.lat);
  if (body.lng !== undefined) pg.lng = Number(body.lng);
  if (body.hygieneRating !== undefined) pg.hygieneRating = Number(body.hygieneRating);
  if (body.rooms !== undefined) pg.rooms = parseRooms(body.rooms);
  if (body.amenities !== undefined) pg.amenities = parseAmenities(body.amenities);
  if (files?.length) {
    pg.photos = [...(pg.photos || []), ...files.map((f) => f.filename)];
  }
}

router.get("/", async (req, res) => {
  const {
    q,
    area,
    foodType,
    sharing,
    gender,
    minRent,
    maxRent,
    minHygiene,
    vacantOnly,
  } = req.query;

  const filter = { status: "approved" };

  if (area) filter.area = area;
  if (foodType && foodType !== "any") filter.foodType = foodType === "both" ? { $in: ["both", "north", "south"] } : { $in: [foodType, "both"] };
  if (gender && gender !== "any") filter.gender = gender;
  if (minHygiene) filter.hygieneRating = { $gte: Number(minHygiene) };
  if (sharing) filter["rooms.sharing"] = Number(sharing);
  if (vacantOnly === "true") filter["rooms.vacantBeds"] = { $gt: 0 };

  if (minRent || maxRent) {
    const rent = {};
    if (minRent) rent.$gte = Number(minRent);
    if (maxRent) rent.$lte = Number(maxRent);
    filter["rooms.rent"] = rent;
  }

  let query = PG.find(filter).populate("manager", "name phone");
  if (q) {
    query = PG.find({
      ...filter,
      $or: [
        { name: new RegExp(q, "i") },
        { area: new RegExp(q, "i") },
        { address: new RegExp(q, "i") },
        { description: new RegExp(q, "i") },
      ],
    }).populate("manager", "name phone");
  }

  const pgs = await query.sort({ updatedAt: -1 }).limit(100);
  res.json({ pgs });
});

router.get("/mine", protect, allow("manager"), async (req, res) => {
  const pgs = await PG.find({ manager: req.user._id }).sort({ updatedAt: -1 });
  res.json({ pgs });
});

router.get("/saved", protect, allow("seeker", "admin"), async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "savedPgs",
    populate: { path: "manager", select: "name phone" },
  });
  res.json({ pgs: user.savedPgs || [] });
});

router.get("/:id", optionalAuth, async (req, res) => {
  const pg = await PG.findById(req.params.id).populate("manager", "name phone email");
  if (!pg) return res.status(404).json({ message: "PG not found" });
  if (pg.status !== "approved") {
    const owner = req.user && String(req.user._id) === String(pg.manager._id || pg.manager);
    const admin = req.user?.role === "admin";
    if (!owner && !admin) {
      return res.status(404).json({ message: "PG not found" });
    }
  }
  res.json({ pg });
});

router.post("/", protect, allow("manager"), upload.array("photos", 8), async (req, res) => {
  try {
    const pg = new PG({ manager: req.user._id, status: "pending" });
    applyPgFields(pg, req.body, req.files);
    if (!pg.name || !pg.area || !pg.address || Number.isNaN(pg.lat) || Number.isNaN(pg.lng)) {
      return res.status(400).json({ message: "Name, area, address and map location are required" });
    }
    await pg.save();
    res.status(201).json({ pg });
  } catch (err) {
    res.status(400).json({ message: err.message || "Could not create listing" });
  }
});

router.patch("/:id", protect, allow("manager"), upload.array("photos", 8), async (req, res) => {
  const pg = await PG.findById(req.params.id);
  if (!pg) return res.status(404).json({ message: "PG not found" });
  if (String(pg.manager) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not your listing" });
  }
  applyPgFields(pg, req.body, req.files);
  if (pg.status === "rejected") pg.status = "pending";
  await pg.save();
  res.json({ pg });
});

router.patch("/:id/vacancies", protect, allow("manager"), async (req, res) => {
  const pg = await PG.findById(req.params.id);
  if (!pg) return res.status(404).json({ message: "PG not found" });
  if (String(pg.manager) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not your listing" });
  }
  const rooms = parseRooms(req.body.rooms);
  if (!rooms.length) return res.status(400).json({ message: "Rooms payload required" });
  pg.rooms = rooms;
  await pg.save();
  res.json({ pg });
});

router.delete("/:id/photos/:filename", protect, allow("manager"), async (req, res) => {
  const pg = await PG.findById(req.params.id);
  if (!pg) return res.status(404).json({ message: "PG not found" });
  if (String(pg.manager) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not your listing" });
  }
  pg.photos = pg.photos.filter((p) => p !== req.params.filename);
  await pg.save();
  res.json({ pg });
});

router.post("/:id/save", protect, allow("seeker"), async (req, res) => {
  const pgId = req.params.id;
  const exists = await PG.findById(pgId);
  if (!exists || exists.status !== "approved") {
    return res.status(404).json({ message: "PG not found" });
  }
  const already = req.user.savedPgs.some((id) => String(id) === pgId);
  if (already) {
    req.user.savedPgs = req.user.savedPgs.filter((id) => String(id) !== pgId);
  } else {
    req.user.savedPgs.push(pgId);
  }
  await req.user.save();
  res.json({ saved: !already, savedPgs: req.user.savedPgs });
});

export default router;
