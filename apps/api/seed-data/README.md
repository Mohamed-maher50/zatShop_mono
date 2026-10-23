# Faker seed data

Each Mongoose entity has a matching factory in this directory. Factories return
plain, typed payloads and do not connect to the database or delete records.

Relationship factories require the IDs they reference so callers can create
records in dependency order:

```ts
import { Types } from "mongoose";

import {
  createBrandSeed,
  createCategorySeed,
  createProductSeed,
} from "./seed-data/index.js";

const categoryId = new Types.ObjectId();
const brandId = new Types.ObjectId();

const category = createCategorySeed();
const brand = createBrandSeed();
const product = createProductSeed({ brandId, categoryId });
```

Use these values with an explicit seed script or test fixture, for example
`await Product.create(createProductSeed({ categoryId }))`.
