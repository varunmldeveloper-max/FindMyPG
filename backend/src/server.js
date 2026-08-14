import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import pgRoutes from "./routes/pgs.js";
import enquiryRoutes from "./routes/enquiries.js";
import adminRoutes from "./routes/admin.js";
import { uploadsDir } from "./middleware/upload.js";
import { User } from "./models/User.js";
import { seedDatabase } from "./seed.js";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use("/uploads", express.static(uploadsDir));

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "findmypg" }));
app.use("/api/auth", authRoutes);
app.use("/api/pgs", pgRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin", adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ message: err.message || "Request failed" });
});

const port = Number(process.env.PORT || 5000);
const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/findmypg";

connectDb(uri)
  .then(async () => {
    if ((await User.countDocuments()) === 0) {
      await seedDatabase({ reset: false });
    }
    app.listen(port, () => console.log(`FindMyPG API on http://localhost:${port}`));
  })
  .catch((err) => {
    console.error("Database connection failed", err);
    process.exit(1);
  });
