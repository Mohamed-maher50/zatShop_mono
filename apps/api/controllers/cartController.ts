import type {
  ApplyCartCouponInput,
  CartAddItemInput,
  CartProductParams,
  CartUpdateQuantityInput,
} from "@repo/zod";
import type { RequestHandler } from "express";

import asyncHandler from "express-async-handler";

import Cart from "../models/cartModel.js";
import Coupon from "../models/couponModel.js";
import Product from "../models/productModel.js";
import { ApiError } from "../utils/apiError.js";
import { getAuthenticatedUserId, notFoundApiError } from "../utils/utils.js";

export const addProductToCart: RequestHandler<
  Record<string, never>,
  unknown,
  CartAddItemInput
> = asyncHandler(async (req, res, next) => {
  const { productId, quantity } = req.body;
  const userId = getAuthenticatedUserId(req);
  const product = await Product.findOne({ _id: productId, isDeleted: false });

  if (!product) {
    return next(
      new ApiError(`No Product found for this id: ${productId}`, 404),
    );
  }
  if (product.stock <= 0) {
    return next(new ApiError("Product is out of stock", 400));
  }

  const availableQuantity = Math.min(quantity, product.stock);
  const cartItem = {
    image: product.imageCover.url,
    price: product.price,
    priceAfterDiscount: product.priceAfterDiscount,
    product: product._id,
    quantity: availableQuantity,
    title: product.title,
  };
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ items: [cartItem], user: userId });
  } else {
    const item = cart.items.find(
      (existingItem) => existingItem.product.toString() === productId,
    );
    if (item) item.quantity = availableQuantity;
    else cart.items.push(cartItem);
  }

  cart = await cart.save();
  res.status(200).json({
    data: cart,
    message: "Product added successfully to your cart",
    numOfCartItems: cart.items.length,
    status: "success",
  });
});

export const updateCartProductCount: RequestHandler<
  CartProductParams,
  unknown,
  CartUpdateQuantityInput
> = asyncHandler(async (req, res, next) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const userId = getAuthenticatedUserId(req);
  const cart = await Cart.findOne({ user: userId }).orFail(
    notFoundApiError(`No cart exist for this user: ${userId}`, 404),
  );
  const item = cart.items.find(
    (cartItem) => cartItem.product.toString() === productId,
  );
  if (!item) {
    return next(
      new ApiError(`No cart item found for product: ${productId}`, 404),
    );
  }

  const product = await Product.findById(productId).orFail(
    notFoundApiError(`No Product found for this id: ${productId}`, 404),
  );
  item.quantity = Math.min(quantity, product.stock);
  const updatedCart = await cart.save();

  res.status(200).json({
    data: updatedCart,
    numOfCartItems: updatedCart.items.length,
    status: "success",
  });
});

export const getLoggedUserCart: RequestHandler = asyncHandler(
  async (req, res) => {
    const userId = getAuthenticatedUserId(req);
    const cart = await Cart.findOne({ user: userId }).orFail(
      notFoundApiError(`No cart exist for this user: ${userId}`, 404),
    );

    res.status(200).json({
      data: cart,
      numOfCartItems: cart.items.length,
      status: "success",
    });
  },
);

export const removeCartProduct: RequestHandler<CartProductParams> =
  asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const userId = getAuthenticatedUserId(req);
    const cart = await Cart.findOneAndUpdate(
      { user: userId },
      { $pull: { items: { product: productId } } },
      { new: true },
    ).orFail(notFoundApiError(`No cart exist for this user: ${userId}`, 404));
    const updatedCart = await cart.save();

    res.status(200).json({
      data: updatedCart,
      numOfCartItems: updatedCart.items.length,
      status: "success",
    });
  });

export const clearLoggedUserCart: RequestHandler = asyncHandler(
  async (req, res) => {
    await Cart.findOneAndDelete({ user: getAuthenticatedUserId(req) });
    res.status(204).send();
  },
);

export const applyCouponToCart: RequestHandler<
  Record<string, never>,
  unknown,
  ApplyCartCouponInput
> = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const cart = await Cart.findOne({ user: userId }).orFail(
    notFoundApiError(`No cart exist for this user: ${userId}`, 404),
  );
  const coupon = await Coupon.findOne({
    active: true,
    expire: { $gt: Date.now() },
    name: req.body.couponName,
  }).orFail(notFoundApiError("Coupon is invalid or has expired", 404));

  if (cart.coupon) {
    cart.coupon.name = coupon.name;
    cart.coupon.value = coupon.discount;
    cart.coupon.type = coupon.type;
  }
  const updatedCart = await cart.save();

  res.status(200).json({
    coupon: coupon.name,
    data: updatedCart,
    numOfCartItems: updatedCart.items.length,
    status: "success",
  });
});
