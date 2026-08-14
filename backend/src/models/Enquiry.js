import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    seeker: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    pg: { type: mongoose.Schema.Types.ObjectId, ref: "PG", required: true },
    message: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    status: { type: String, enum: ["new", "read", "closed"], default: "new" },
  },
  { timestamps: true }
);

export const Enquiry = mongoose.model("Enquiry", enquirySchema);
