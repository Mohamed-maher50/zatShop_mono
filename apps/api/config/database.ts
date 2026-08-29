import type { Connection } from "mongoose";

import mongoose from "mongoose";

import { getRequiredEnv } from "./env.js";

let connectionPromise: Promise<Connection> | undefined;

const connectToDatabase = async (databaseUri: string): Promise<Connection> => {
  const connection = await mongoose.connect(databaseUri);
  console.log(`Database Connected: ${connection.connection.host}`);
  return connection.connection;
};

export const dbConnection = async (): Promise<Connection> => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  console.log(getRequiredEnv("DB_URI"));
  connectionPromise ??= connectToDatabase(getRequiredEnv("DB_URI"));

  try {
    return await connectionPromise;
  } catch (error) {
    connectionPromise = undefined;
    throw error;
  }
};
