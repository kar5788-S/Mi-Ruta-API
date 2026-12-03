import { MongoClient } from "mongodb";

let client;
let database;
let connectionPromise;

export async function connectDB() {
  if (database) return database;
  if (connectionPromise) return connectionPromise;

  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
  const databaseName = process.env.MONGODB_NAME || "mi-ruta-api";
  client = new MongoClient(uri);
  connectionPromise = client.connect()
    .then((connectedClient) => {
      database = connectedClient.db(databaseName);
      return database;
    })
    .catch(async (error) => {
      await client.close();
      client = undefined;
      connectionPromise = undefined;
      throw error;
    });
  return connectionPromise;
}

export function getDB() {
  if (!database) {
    throw new Error("La conexión del driver oficial de MongoDB no está inicializada.");
  }
  return database;
}

export async function closeDB() {
  if (client) await client.close();
  client = undefined;
  database = undefined;
  connectionPromise = undefined;
}
