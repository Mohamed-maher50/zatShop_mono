import fs from "fs";
import dotenv from "dotenv";
import Product from "../../models/productModel.js";
import { dbConnection } from "../../config/database.js";

dotenv.config({ path: "../../config.env" });

// connect to DB
await dbConnection();

// Read data
const products = JSON.parse(fs.readFileSync("./products.json"));

// Insert data into DB
const insertData = async () => {
  try {
    await Product.create(products);
    console.log("Data Inserted");
    process.exit();
  } catch (error) {
    console.error(error);
  }
};

// Delete data from DB
const destroyData = async () => {
  try {
    await Product.deleteMany();
    console.log("Data Destroyed");
    process.exit();
  } catch (error) {
    console.error(error);
  }
};

if (process.argv[2] === "-i") {
  insertData();
} else if (process.argv[2] === "-d") {
  destroyData();
}
