import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    sharing: { type: Number, enum: [1, 2, 3, 4], required: true },
    rent: { type: Number, required: true, min: 0 },
    vacantBeds: { type: Number, required: true, min: 0 },
    totalBeds: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const pgSchema = new mongoose.Schema(
  {
    manager: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    area: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: "Bangalore" },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    gender: { type: String, enum: ["male", "female", "coliving"], default: "coliving" },
    foodType: { type: String, enum: ["north", "south", "both", "none"], default: "both" },
    foodNotes: { type: String, default: "" },
    hygieneRating: { type: Number, min: 1, max: 5, default: 4 },
    amenities: [{ type: String }],
    photos: [{ type: String }],
    rooms: { type: [roomSchema], default: [] },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    rejectReason: { type: String, default: "" },
  },
  { timestamps: true }
);

pgSchema.index({ name: "text", area: "text", address: "text", description: "text" });
pgSchema.index({ lat: 1, lng: 1 });

pgSchema.virtual("rentRange").get(function rentRange() {
  if (!this.rooms?.length) return { min: 0, max: 0 };
  const rents = this.rooms.map((r) => r.rent);
  return { min: Math.min(...rents), max: Math.max(...rents) };
});

pgSchema.virtual("totalVacant").get(function totalVacant() {
  return (this.rooms || []).reduce((sum, r) => sum + r.vacantBeds, 0);
});

pgSchema.set("toJSON", { virtuals: true });
pgSchema.set("toObject", { virtuals: true });

export const PG = mongoose.model("PG", pgSchema);
