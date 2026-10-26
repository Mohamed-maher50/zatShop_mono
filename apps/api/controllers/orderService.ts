import type { Request, RequestHandler } from "express";

import asyncHandler from "express-async-handler";
import mongoose, { Types } from "mongoose";
import type { ClientSession } from "mongoose";
import Stripe from "stripe";
import type { CreateOrderInput } from "@repo/zod";

import {
  getStripeSecretKey,
  getStripeSuccessUrl,
  getStripeWebhookSecret,
} from "../config/env.js";
import Cart from "../models/cartModel.js";
import type { CartItem, cartType } from "../models/cartModel.js";
import { CouponModel } from "../models/couponModel.js";
import Order, {
  type OrderDocument,
  type OrderShippingAddress,
} from "../models/orderModel.js";
import Product from "../models/productModel.js";
import User from "../models/userModel.js";
import { ApiError } from "../utils/apiError.js";
import * as factory from "./handlersFactory.js";
import { CityModel } from "../models/CitiesModel.js";
import { GovernmentModel } from "../models/governmentModel.js";

interface CartIdParams {
  [key: string]: string;
  cartId: string;
}

interface IdParams {
  [key: string]: string;
  id: string;
}

interface CheckoutCartProduct {
  description: string;
  images: Array<{
    url: string;
  }>;
  title: string;
}

type CheckoutCartItem = Omit<CartItem, "product"> & {
  product: CheckoutCartProduct;
};

type AuthenticatedUser = NonNullable<Request["user"]>;
type CreatedOrder = OrderDocument;
type OrderShippingAddressInput = CreateOrderInput["shippingAddress"];

const stripe = new Stripe(getStripeSecretKey());

const ensureCartCouponIsCurrent = async (
  cart: Pick<cartType, "coupon">,
  session?: ClientSession,
): Promise<void> => {
  if (!cart.coupon?.name) return;

  const query = CouponModel.findOne({
    active: true,
    expire: { $gt: new Date() },
    name: cart.coupon.name,
  });
  if (session) query.session(session);
  const coupon = await query;

  if (
    !coupon ||
    coupon.discount !== cart.coupon.value ||
    (coupon.type ?? "percentage") !== (cart.coupon.type ?? "percentage")
  ) {
    throw new ApiError(
      "The applied coupon is no longer valid. Please apply a valid coupon.",
      409,
    );
  }
};

const getAuthenticatedUser = (
  req: Pick<Request, "user">,
): AuthenticatedUser => {
  const { user } = req;

  if (!user) {
    throw new ApiError("Authentication required", 401);
  }

  return user;
};

const toStripeMetadata = (
  shippingAddress: OrderShippingAddressInput,
): Stripe.MetadataParam => {
  const metadata: Stripe.MetadataParam = {};

  for (const [key, value] of Object.entries(shippingAddress)) {
    if (typeof value === "string") metadata[key] = value;
    if (typeof value === "boolean") metadata[key] = String(value);
  }

  return metadata;
};

const toOrderShippingAddress = (
  metadata: Stripe.Metadata | null,
): OrderShippingAddressInput => ({
  address: metadata?.address ?? "",
  apartment: metadata?.apartment,
  city: metadata?.city ?? "",
  fullName: metadata?.fullName ?? "",
  governorate: metadata?.governorate ?? "",
  isDefault: metadata?.isDefault === "true",
  phone: metadata?.phone ?? "",
});

const toPersistedOrderShippingAddress = (
  shippingAddress: OrderShippingAddressInput,
): OrderShippingAddress => ({
  ...shippingAddress,
  city: new Types.ObjectId(shippingAddress.city),
  governorate: new Types.ObjectId(shippingAddress.governorate),
  isDefault: shippingAddress.isDefault ?? false,
});

const getStripeSignature = (req: Pick<Request, "headers">): string => {
  const signatureHeader = req.headers["stripe-signature"];

  if (!signatureHeader) {
    throw new ApiError("Missing Stripe signature", 400);
  }

  return Array.isArray(signatureHeader)
    ? signatureHeader.join(",")
    : signatureHeader;
};

const restoreReservedInventory = async (items: CartItem[]): Promise<void> => {
  await Promise.all(
    items.map((item) =>
      Product.updateOne(
        { _id: item.product },
        {
          $inc: {
            sold: -Number(item.quantity),
            stock: Number(item.quantity),
          },
        },
      ),
    ),
  );
};

const reserveCartInventory = async (items: CartItem[]): Promise<CartItem[]> => {
  const reservedItems: CartItem[] = [];

  try {
    for (const item of items) {
      const result = await Product.updateOne(
        {
          _id: item.product,
          stock: { $gte: Number(item.quantity) },
        },
        {
          $inc: {
            sold: Number(item.quantity),
            stock: -Number(item.quantity),
          },
        },
      );

      if (result.modifiedCount !== 1) {
        throw new ApiError(
          `Insufficient stock for product: ${item.product}`,
          409,
        );
      }

      reservedItems.push(item);
    }
  } catch (error) {
    try {
      await restoreReservedInventory(reservedItems);
    } catch (restoreError) {
      console.error(
        "Unable to restore reserved product inventory:",
        restoreError,
      );
    }

    throw error;
  }

  return reservedItems;
};

// @desc    Create new cash order
// @route   POST /api/v1/orders/:cartId
// @access  Private/User
export const createCashOrder: RequestHandler<
  CartIdParams,
  unknown,
  CreateOrderInput
> = asyncHandler(async (req, res) => {
  const user = getAuthenticatedUser(req);
  const { shippingAddress } = req.body;

  try {
    const order = await mongoose.connection.transaction(async (session) => {
      const cart = await Cart.findOne({
        _id: req.params.cartId,
        user: user._id,
      }).session(session);

      if (!cart) throw new ApiError(req.t("orders.cartNotFound"), 404);
      if (cart.items.length === 0)
        throw new ApiError(req.t("orders.emptyCart"), 400);

      await ensureCartCouponIsCurrent(cart, session);

      const government = await GovernmentModel.findById(
        shippingAddress.governorate,
      ).session(session);

      if (!government) {
        throw new ApiError(req.t("orders.governorateNotFound"), 404);
      }

      const city = await CityModel.findOne({
        _id: shippingAddress.city,
        government_id: government._id,
      }).session(session);

      if (!city) throw new ApiError(req.t("orders.invalidCity"), 400);

      const shippingPrice = government.shappingPrice;

      if (!Number.isFinite(shippingPrice) || shippingPrice < 0)
        throw new ApiError(req.t("orders.shippingUnavailable"), 409);

      // A fully discounted cart has a valid price of zero.
      const cartPrice = cart.totalPriceAfterDiscount ?? cart.subtotal;
      if (
        !Number.isFinite(cartPrice) ||
        cartPrice < 0 ||
        !Number.isFinite(cart.subtotal) ||
        cart.subtotal < 0
      ) {
        throw new ApiError(req.t("orders.invalidCart"), 409);
      }

      for (const item of cart.items) {
        if (!Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
          throw new ApiError(req.t("orders.invalidCart"), 409);
        }

        const result = await Product.updateOne(
          {
            _id: item.product,
            isDeleted: { $ne: true },
            stock: { $gte: item.quantity },
          },
          { $inc: { sold: item.quantity, stock: -item.quantity } },
          { session },
        );

        if (result.modifiedCount !== 1) {
          throw new ApiError(req.t("orders.insufficientStock"), 409);
        }
      }

      const order = new Order({
        cartItems: cart.items,
        paymentMethodType: "cash",
        shippingAddress: {
          ...shippingAddress,
          city: new Types.ObjectId(shippingAddress.city),
          governorate: government._id,
          isDefault: shippingAddress.isDefault ?? false,
        },
        shippingPrice: Number(shippingPrice.toFixed(2)),
        subtotal: cart.subtotal,
        taxPrice: 0,
        totalOrderPrice: Number(
          (cartPrice + Number(shippingPrice.toFixed(2))).toFixed(2),
        ),
        user: user._id,
      });
      await order.save({ session });
      await order.populate([
        {
          path: "shippingAddress.city",
          select: "name",
          options: { session },
          ordered: true,
        },
        {
          path: "shippingAddress.governorate",
          select: "name",
          options: { session },
          ordered: true,
        },
      ]);
      const result = await Cart.deleteOne(
        { _id: cart._id, user: user._id },
        { session },
      );
      if (result.deletedCount !== 1) {
        throw new ApiError(req.t("orders.cartChanged"), 409);
      }

      return order;
    });
    res.status(201).json({ data: order, status: "success" });
  } catch (error) {
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 20) {
      console.log(error);
      throw new ApiError(req.t("orders.checkoutUnavailable"), 503);
    }
    throw error;
  }
});

// @desc    Get specific order by ID
// @route   GET /api/v1/orders/:id
// @access  Private/User-Admin
export const getSpecificOrder: RequestHandler<IdParams> = asyncHandler(
  async (req, res, next) => {
    const user = getAuthenticatedUser(req);
    const order = await Order.findOne({
      _id: req.params.id,
      ...(user.role === "user" ? { user: user._id } : {}),
    });

    if (!order) {
      next(
        new ApiError(`There is no order for this id: ${req.params.id}`, 404),
      );
      return;
    }

    res.status(200).json({ data: order });
  },
);

// @desc    Filter orders for logged user
// @route   Middleware for GET /api/v1/orders
// @access  Private/User
export const filterOrdersForLoggedUser: RequestHandler = asyncHandler(
  async (req, _res, next) => {
    const user = getAuthenticatedUser(req);

    if (user.role === "user") {
      req.filterObject = { user: user._id };
    }

    next();
  },
);

// @desc    Get all orders
// @route   GET /api/v1/orders
// @access  Private/User-Admin
export const getAllOrders = factory.getAll(Order);

// @desc    Update order status to paid
// @route   PUT /api/v1/orders/:id/pay
// @access  Private/User-Admin
export const updateOrderToPaid: RequestHandler<IdParams> = asyncHandler(
  async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
      next(
        new ApiError(`There is no order for this id: ${req.params.id}`, 404),
      );
      return;
    }

    order.isPaid = true;
    order.paidAt = new Date();

    const updatedOrder = await order.save();

    res.status(200).json({
      data: updatedOrder,
      status: "success",
    });
  },
);

// @desc    Update order status to delivered
// @route   PUT /api/v1/orders/:id/deliver
// @access  Private/Admin
export const updateOrderToDelivered: RequestHandler<IdParams> = asyncHandler(
  async (req, res, next) => {
    const order = await Order.findById(req.params.id);

    if (!order) {
      next(
        new ApiError(`There is no order for this id: ${req.params.id}`, 404),
      );
      return;
    }

    order.isDelivered = true;
    order.deliveredAt = new Date();

    const updatedOrder = await order.save();

    res.status(200).json({
      data: updatedOrder,
      status: "success",
    });
  },
);

// @desc    Create checkout session for Stripe payment
// @route   GET /api/v1/orders/checkout/:cartId
// @access  Private/User
export const checkoutSession: RequestHandler<
  CartIdParams,
  unknown,
  CreateOrderInput
> = asyncHandler(async (req, res, next) => {
  const user = getAuthenticatedUser(req);

  // Get the current cart
  const cart = await Cart.findOne({
    _id: req.params.cartId,
    user: user._id,
  }).populate("items.product");
  if (!cart) {
    next(new ApiError(`There is no cart for this user: ${user._id}`, 404));
    return;
  }

  await ensureCartCouponIsCurrent(cart);

  let coupon: Stripe.Coupon | undefined;
  if (cart.coupon?.value) {
    coupon = await stripe.coupons.create({
      currency: "egp",
      duration: "once",
      ...(cart.coupon.type === "fixed"
        ? { amount_off: Math.round(cart.coupon.value * 100) }
        : { percent_off: cart.coupon.value }),
    });
  }

  const lineItems = cart.items.map((cartItem) => {
    const item = cartItem as unknown as CheckoutCartItem;

    return {
      price_data: {
        currency: "egp",
        product_data: {
          description: item.product.description,
          images: item.product.images.map((image) => image.url),
          name: item.product.title,
        },
        unit_amount: Math.round((item.priceAfterDiscount ?? item.price) * 100),
      },
      quantity: item.quantity,
    };
  });
  const discounts = coupon
    ? [
        {
          coupon: coupon.id,
        },
      ]
    : [];
  // Create Stripe checkout session
  const session = await stripe.checkout.sessions.create({
    cancel_url: getStripeSuccessUrl(),
    client_reference_id: req.params.cartId,
    customer_email: user.email,
    discounts,
    line_items: lineItems,

    metadata: toStripeMetadata(req.body.shippingAddress),
    mode: "payment",
    success_url: getStripeSuccessUrl(),
  });

  res.status(200).json({
    session,
    status: "success",
  });
});

// @desc    Create order after successful Stripe payment
// @route   Internal function called by webhook
const createOrderCheckout = async (session: Stripe.Checkout.Session) => {
  const cartId = session.client_reference_id;
  const { amount_total: amountTotal, customer_email: customerEmail } = session;

  if (!cartId || amountTotal === null || !customerEmail) {
    throw new Error("Checkout session is missing required order data");
  }

  const existingOrder = await Order.findOne({
    stripeCheckoutSessionId: session.id,
  });
  if (existingOrder) {
    return existingOrder;
  }

  const checkoutAmount = amountTotal / 100;
  const shippingAddress = toOrderShippingAddress(session.metadata);
  const user = await User.findOne({ email: customerEmail });
  if (!user) {
    throw new Error("Checkout user not found");
  }

  const cart = await Cart.findOne({ _id: cartId, user: user._id });
  if (!cart) {
    throw new Error("Cart not found for checkout user");
  }

  const reservedItems = await reserveCartInventory(cart.items);
  let order: CreatedOrder | undefined;

  try {
    order = await Order.create({
      cartItems: cart.items,
      isPaid: true,
      paidAt: new Date(),
      paymentMethodType: "card",
      shippingAddress: toPersistedOrderShippingAddress(shippingAddress),
      stripeCheckoutSessionId: session.id,
      subtotal: cart.subtotal,
      totalOrderPrice: checkoutAmount,
      user: user._id,
    });

    await Cart.findOneAndDelete({ _id: cart._id, user: user._id });
    return order;
  } catch (error) {
    await restoreReservedInventory(reservedItems);

    if (order) {
      await Order.deleteOne({ _id: order._id });
    }

    const completedOrder = await Order.findOne({
      stripeCheckoutSessionId: session.id,
    });
    if (completedOrder) {
      return completedOrder;
    }

    throw error;
  }
};

// @desc    Webhook handler for Stripe payment completion
// @route   POST /webhook-checkout
// @access  From Stripe
export const webhookCheckout: RequestHandler = async (req, res) => {
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      getStripeSignature(req),
      getStripeWebhookSecret(),
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown webhook error";
    res.status(400).send(`Webhook error: ${message}`);
    return;
  }

  if (event.type === "checkout.session.completed") {
    try {
      await createOrderCheckout(event.data.object as Stripe.Checkout.Session);
    } catch (error) {
      console.error("Error creating order from webhook:", error);
      res.status(500).json({ received: false });
      return;
    }
  }

  res.status(200).json({ received: true });
};
