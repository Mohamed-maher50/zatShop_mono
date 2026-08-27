import "dotenv/config";

import { app } from "./app.js";
import { dbConnection } from "./config/database.js";

await dbConnection();

export default app;
