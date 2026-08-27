import "dotenv/config";

import mongoose from "mongoose";
import toobusy from "toobusy-js";

import { app } from "./app.js";
import { dbConnection } from "./config/database.js";
import { getPort } from "./config/env.js";

const port = getPort();

await dbConnection();

export const server = app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

let shutdownPromise: Promise<void> | undefined;

const closeServer = async (): Promise<void> => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};

const shutdown = async (exitCode = 0): Promise<void> => {
  shutdownPromise ??= (async () => {
    try {
      await closeServer();
      toobusy.shutdown();
      await mongoose.disconnect();
    } catch (error) {
      console.error("Shutdown Error:", error);
      process.exitCode = 1;
      return;
    }

    process.exitCode = exitCode;
  })();

  await shutdownPromise;
};

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});

process.on("unhandledRejection", (error) => {
  console.error("Unhandled Rejection:", error);
  void shutdown(1);
});
