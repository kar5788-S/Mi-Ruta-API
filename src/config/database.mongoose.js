import mongoose from "mongoose";

let connectionPromise;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
  const dbName = process.env.MONGODB_NAME || "mi-ruta-api";
  connectionPromise = mongoose.connect(uri, { dbName })
    .then(() => mongoose.connection)
    .catch(async (error) => {
      connectionPromise = undefined;
      if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
      throw error;
    });
  return connectionPromise;
}

export async function closeDB() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  connectionPromise = undefined;
}
