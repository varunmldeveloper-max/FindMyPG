import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let memoryServer;

const pickWritableRoot = () => {
  const candidates = ["E:\\", "D:\\", "C:\\"];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return candidate.replace(/\\$/, "");
      }
    } catch {
      // Ignore invalid or inaccessible roots and keep trying.
    }
  }

  return "C:\\";
};

const storageRoot = process.env.MONGOMS_STORAGE_ROOT || pickWritableRoot();
const downloadDir = process.env.MONGOMS_DOWNLOAD_DIR || path.join(storageRoot, "mongodb-binaries");
const dbPath = process.env.MONGOMS_DB_PATH || path.join(storageRoot, "mongodb-memory-data", `run-${Date.now()}`);
const tempDir = process.env.MONGOMS_TMP_DIR || path.join(storageRoot, "mongodb-memory-tmp");

fs.mkdirSync(downloadDir, { recursive: true });
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
fs.mkdirSync(dbPath, { recursive: true });
fs.mkdirSync(tempDir, { recursive: true });

process.env.DOWNLOAD_DIR = downloadDir;
process.env.TMP = tempDir;
process.env.TEMP = tempDir;

export async function connectDb(uri) {
  mongoose.set("strictQuery", true);
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log("MongoDB connected");
    return { memory: false };
  } catch {
    console.warn("MongoDB is not running on 27017. Starting an in-memory database for this session.");
    memoryServer = await MongoMemoryServer.create({
      binary: {
        version: process.env.MONGOMS_VERSION || "7.0.14",
        downloadDir,
      },
      instance: {
        dbPath,
      },
    });
    await mongoose.connect(memoryServer.getUri("findmypg"));
    console.log("In-memory MongoDB ready");
    return { memory: true };
  }
}
