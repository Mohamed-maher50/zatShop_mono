import mongoose, { type Types } from "mongoose";

import { getRequiredEnv } from "../config/env.js";

const BACKUP_COLLECTION = "order_shipping_address_snapshot_backups";
const CONFIRMATION_VARIABLE = "CONFIRM_SNAPSHOT_SHIPPING_ADDRESSES";

interface UserAddress {
  _id?: Types.ObjectId;
  address?: string;
  apartment?: string;
  city?: Types.ObjectId;
  fullName?: string;
  governorate?: Types.ObjectId;
  isDefault?: boolean;
  phone?: string;
}

interface LegacySnapshot {
  address?: string;
  apartment?: string;
  city?: string;
  firstName?: string;
  governorate?: string;
  lastName?: string;
  phone?: string;
}

type LegacyShippingAddress = Types.ObjectId | LegacySnapshot;

interface LegacyOrder {
  _id: Types.ObjectId;
  shippingAddress?: LegacyShippingAddress | UserAddress;
  user?: Types.ObjectId;
}

interface LegacyUser {
  _id: Types.ObjectId;
  addresses?: UserAddress[];
}

interface ShippingAddressBackup {
  orderId: Types.ObjectId;
  originalShippingAddress: LegacyShippingAddress;
}

const isObjectId = (value: unknown): value is Types.ObjectId =>
  value instanceof mongoose.Types.ObjectId;

const isUserAddress = (value: unknown): value is UserAddress => {
  if (!value || typeof value !== "object" || isObjectId(value)) return false;

  const address = value as UserAddress;
  return (
    isObjectId(address.city) &&
    isObjectId(address.governorate) &&
    typeof address.fullName === "string"
  );
};

const isLegacySnapshot = (value: unknown): value is LegacySnapshot => {
  if (!value || typeof value !== "object" || isObjectId(value)) return false;

  const address = value as LegacySnapshot;
  return (
    typeof address.city === "string" &&
    typeof address.governorate === "string" &&
    typeof address.firstName === "string" &&
    typeof address.lastName === "string"
  );
};

const findEntityIdByName = async (
  collectionName: "cities" | "governments",
  name: string,
): Promise<Types.ObjectId | undefined> => {
  const database = mongoose.connection.db;
  if (!database) throw new Error("Database connection is unavailable.");

  const entity = await database
    .collection<{ _id: Types.ObjectId; name?: string }>(collectionName)
    .findOne({ name }, { projection: { _id: 1 } });
  return entity?._id;
};

const toUserAddress = async (
  shippingAddress: LegacyShippingAddress,
  user: LegacyUser | null,
): Promise<UserAddress | undefined> => {
  if (isObjectId(shippingAddress)) {
    return user?.addresses?.find((address) =>
      address._id?.equals(shippingAddress),
    );
  }

  if (!isLegacySnapshot(shippingAddress)) return undefined;

  const cityName = shippingAddress.city;
  const governorateName = shippingAddress.governorate;
  if (!cityName || !governorateName) return undefined;

  const [city, governorate] = await Promise.all([
    findEntityIdByName("cities", cityName),
    findEntityIdByName("governments", governorateName),
  ]);

  if (!city || !governorate) return undefined;

  return {
    address: shippingAddress.address ?? "",
    apartment: shippingAddress.apartment,
    city,
    fullName: `${shippingAddress.firstName} ${shippingAddress.lastName}`.trim(),
    governorate,
    isDefault: false,
    phone: shippingAddress.phone ?? "",
  };
};

const applyMigration = async (): Promise<void> => {
  const database = mongoose.connection.db;
  if (!database) throw new Error("Database connection is unavailable.");

  const backups = database.collection<ShippingAddressBackup>(BACKUP_COLLECTION);
  const orders = database.collection<LegacyOrder>("orders");
  const users = database.collection<LegacyUser>("users");
  let migratedOrders = 0;
  let skippedOrders = 0;

  for await (const order of orders.find({})) {
    const originalShippingAddress = order.shippingAddress;
    if (!originalShippingAddress || isUserAddress(originalShippingAddress)) {
      continue;
    }

    const user = order.user
      ? await users.findOne(
          { _id: order.user },
          { projection: { addresses: 1 } },
        )
      : null;
    const shippingAddress = await toUserAddress(originalShippingAddress, user);

    if (!shippingAddress) {
      skippedOrders += 1;
      continue;
    }

    await backups.updateOne(
      { orderId: order._id },
      {
        $setOnInsert: {
          orderId: order._id,
          originalShippingAddress,
        },
      },
      { upsert: true },
    );
    await orders.updateOne({ _id: order._id }, { $set: { shippingAddress } });
    migratedOrders += 1;
  }

  console.log(
    `Migrated ${migratedOrders} shipping addresses to the User address shape; skipped ${skippedOrders} orders without a resolvable address.`,
  );
};

const rollbackMigration = async (): Promise<void> => {
  const database = mongoose.connection.db;
  if (!database) throw new Error("Database connection is unavailable.");

  const backups = database.collection<ShippingAddressBackup>(BACKUP_COLLECTION);
  const orders = database.collection<LegacyOrder>("orders");
  let restoredOrders = 0;

  for await (const backup of backups.find({})) {
    const result = await orders.updateOne(
      { _id: backup.orderId },
      { $set: { shippingAddress: backup.originalShippingAddress } },
    );
    restoredOrders += result.modifiedCount;
  }

  console.log(`Restored ${restoredOrders} original shipping addresses.`);
};

const run = async (): Promise<void> => {
  if (process.env[CONFIRMATION_VARIABLE] !== "true") {
    throw new Error(
      `Set ${CONFIRMATION_VARIABLE}=true before running this database migration.`,
    );
  }

  await mongoose.connect(getRequiredEnv("DB_URI"));

  if (process.argv.includes("--rollback")) {
    await rollbackMigration();
    return;
  }

  await applyMigration();
};

void run()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
