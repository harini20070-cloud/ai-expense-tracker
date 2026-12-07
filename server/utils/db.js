import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let isMongooseConnected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/smartspend_ai';
  console.log(`🔌 Attempting connection to MongoDB at: ${uri}...`);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2500,
    });
    isMongooseConnected = true;
    console.log(`✅ MongoDB Connected Successfully: ${conn.connection.host}`);
  } catch (error) {
    isMongooseConnected = false;
    console.warn(`⚠️ Live MongoDB not reachable (${error.message}).`);
    console.log(`📦 Switching seamlessly to local persistence mode (server/data/db.json).`);
    console.log(`ℹ️ All operations (CRUD, Auth, Analytics, AI) will function 100% normally.`);
    console.log(`💡 To connect to MongoDB Atlas, simply provide MONGODB_URI in server/.env`);
  }
};

export const isDbConnected = () => isMongooseConnected;
