import "dotenv/config";
import { app } from "./app.js";
import { connectDB as connectMongoDB } from "./config/database.js";
import { connectDB as connectMongoose } from "./config/database.mongoose.js";

const port = Number(process.env.PORT) || 3001;
const host = process.env.HOST || "0.0.0.0";

try {
  await Promise.all([connectMongoDB(), connectMongoose()]);
  app.listen(port, host, () => {
    console.log("Conexión a MongoDB y Mongoose establecida.");
    console.log(`Mi Ruta está disponible en http://localhost:${port}`);
    console.log(`API V1 (JSON): http://localhost:${port}/api/v1`);
    console.log(`API V2 (MongoDB Driver): http://localhost:${port}/api/v2`);
    console.log(`API V3 (Mongoose): http://localhost:${port}/api/v3`);
  });
} catch (error) {
  console.error("No se pudo iniciar el servidor:", error);
  process.exitCode = 1;
}
