import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri?.trim()) throw new Error("Missing MONGO_URI environment variable");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  console.log("Connected to the database successfully");
}
