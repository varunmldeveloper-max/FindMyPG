import "dotenv/config";
import { connectDb } from "./config/db.js";
import { User } from "./models/User.js";
import { PG } from "./models/PG.js";

const listings = [
  {
    name: "GreenNest PG Koramangala",
    area: "Koramangala",
    address: "12, 5th Block, Koramangala, Bangalore 560095",
    lat: 12.9352,
    lng: 77.6245,
    gender: "coliving",
    foodType: "both",
    foodNotes: "North and South veg thalis. Egg on request. Homestyle dinner by 8:30pm.",
    hygieneRating: 4.5,
    amenities: ["wifi", "laundry", "power backup", "cctv", "housekeeping"],
    description:
      "Walkable to Forum Mall and startup offices. Bright rooms, daily housekeeping, RO water.",
    rooms: [
      { sharing: 2, rent: 12000, vacantBeds: 2, totalBeds: 8 },
      { sharing: 3, rent: 9500, vacantBeds: 1, totalBeds: 9 },
    ],
  },
  {
    name: "HSR Homely Stay",
    area: "HSR Layout",
    address: "27th Main, Sector 2, HSR Layout, Bangalore 560102",
    lat: 12.9121,
    lng: 77.6446,
    gender: "female",
    foodType: "south",
    foodNotes: "South Indian breakfast (idli, dosa, pongal) and rice meals. Strictly vegetarian.",
    hygieneRating: 5,
    amenities: ["wifi", "ac", "laundry", "cctv", "security"],
    description: "Women-only PG with biometric entry, attached baths, and a quiet study lounge.",
    rooms: [
      { sharing: 2, rent: 14000, vacantBeds: 0, totalBeds: 6 },
      { sharing: 3, rent: 11000, vacantBeds: 3, totalBeds: 9 },
    ],
  },
  {
    name: "Indiranagar North Kitchen PG",
    area: "Indiranagar",
    address: "100 Feet Road, Indiranagar, Bangalore 560038",
    lat: 12.9784,
    lng: 77.6408,
    gender: "male",
    foodType: "north",
    foodNotes: "Roti, dal, sabzi, paneer twice a week. Non-veg Friday.",
    hygieneRating: 4,
    amenities: ["wifi", "parking", "power backup", "tv"],
    description: "Close to metro. Ideal for working men who prefer North Indian meals.",
    rooms: [
      { sharing: 2, rent: 13000, vacantBeds: 2, totalBeds: 10 },
      { sharing: 4, rent: 8000, vacantBeds: 4, totalBeds: 12 },
    ],
  },
  {
    name: "Whitefield TechStay",
    area: "Whitefield",
    address: "ITPL Main Road, Whitefield, Bangalore 560066",
    lat: 12.9698,
    lng: 77.7499,
    gender: "coliving",
    foodType: "both",
    foodNotes: "Buffet with North and South counters. Packed lunch available.",
    hygieneRating: 4,
    amenities: ["wifi", "ac", "gym", "laundry", "parking"],
    description: "Shuttle-friendly to ITPL and EPIP. AC rooms and a small gym.",
    rooms: [
      { sharing: 2, rent: 15500, vacantBeds: 1, totalBeds: 8 },
      { sharing: 3, rent: 12500, vacantBeds: 2, totalBeds: 12 },
      { sharing: 4, rent: 9800, vacantBeds: 0, totalBeds: 8 },
    ],
  },
  {
    name: "BTM Budget Nest",
    area: "BTM Layout",
    address: "16th Main, BTM 2nd Stage, Bangalore 560076",
    lat: 12.9166,
    lng: 77.6101,
    gender: "male",
    foodType: "south",
    foodNotes: "Unlimited rice meals, sambar, rasam. Tea twice a day.",
    hygieneRating: 3.5,
    amenities: ["wifi", "laundry", "housekeeping"],
    description: "Affordable sharing rooms near silk board buses. Clean common washrooms.",
    rooms: [
      { sharing: 3, rent: 7500, vacantBeds: 5, totalBeds: 12 },
      { sharing: 4, rent: 6200, vacantBeds: 6, totalBeds: 16 },
    ],
  },
  {
    name: "Jayanagar Classic PG",
    area: "Jayanagar",
    address: "11th Main, Jayanagar 4th Block, Bangalore 560011",
    lat: 12.925,
    lng: 77.5938,
    gender: "female",
    foodType: "south",
    foodNotes: "Traditional Kannada meals. Filter coffee. Festival specials.",
    hygieneRating: 5,
    amenities: ["wifi", "cctv", "security", "housekeeping", "power backup"],
    description: "Quiet residential lane. High hygiene score, attached bathrooms.",
    rooms: [
      { sharing: 2, rent: 13500, vacantBeds: 1, totalBeds: 6 },
      { sharing: 3, rent: 10500, vacantBeds: 0, totalBeds: 6 },
    ],
  },
  {
    name: "Marathahalli WorkHub PG",
    area: "Marathahalli",
    address: "Outer Ring Road, Marathahalli, Bangalore 560037",
    lat: 12.9592,
    lng: 77.6974,
    gender: "coliving",
    foodType: "north",
    foodNotes: "North Indian veg + chicken 3 days. Tiffin for office.",
    hygieneRating: 4,
    amenities: ["wifi", "ac", "laundry", "parking", "cctv"],
    description: "ORR access for IT corridor commuters. Mix of AC 2 and 3 sharing.",
    rooms: [
      { sharing: 2, rent: 14500, vacantBeds: 2, totalBeds: 8 },
      { sharing: 3, rent: 11200, vacantBeds: 3, totalBeds: 9 },
    ],
  },
  {
    name: "Electronic City Value PG",
    area: "Electronic City",
    address: "Neeladri Road, Electronic City Phase 1, Bangalore 560100",
    lat: 12.8452,
    lng: 77.6602,
    gender: "male",
    foodType: "both",
    foodNotes: "South breakfast, North dinner. Unlimited meals.",
    hygieneRating: 3.5,
    amenities: ["wifi", "power backup", "parking"],
    description: "Budget stay for Phase 1 offices. Regular vacancy updates.",
    rooms: [
      { sharing: 3, rent: 8500, vacantBeds: 4, totalBeds: 12 },
      { sharing: 4, rent: 7000, vacantBeds: 2, totalBeds: 16 },
    ],
  },
];

export async function seedDatabase({ reset = true } = {}) {
  if (reset) {
    await User.deleteMany({});
    await PG.deleteMany({});
  }

  const manager = await User.create({
    name: "Priya Sharma",
    email: "manager@findmypg.com",
    password: "Manager@123",
    phone: "9876543210",
    role: "manager",
  });

  await User.create({
    name: "FindMyPG Admin",
    email: "admin@findmypg.com",
    password: "Admin@123",
    phone: "9999900000",
    role: "admin",
  });

  await User.create({
    name: "Rahul Verma",
    email: "seeker@findmypg.com",
    password: "Seeker@123",
    phone: "9123456780",
    role: "seeker",
  });

  await PG.insertMany(
    listings.map((item, i) => ({
      ...item,
      manager: manager._id,
      status: i === listings.length - 1 ? "pending" : "approved",
      photos: [],
    }))
  );

  console.log("Seed complete");
  console.log("Admin   admin@findmypg.com / Admin@123");
  console.log("Manager manager@findmypg.com / Manager@123");
  console.log("Seeker  seeker@findmypg.com / Seeker@123");
}

const isCli = process.argv[1]?.includes("seed.js");
if (isCli) {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/findmypg";
  connectDb(uri)
    .then(() => seedDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
