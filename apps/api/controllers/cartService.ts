import type { Request, RequestHandler } from "express";
import type { Types } from "mongoose";

import asyncHandler from "express-async-handler";

import { ApiError } from "../utils/apiError.js";
import Cart from "../models/cartModel.js";
import Coupon from "../models/couponModel.js";
import Product from "../models/productModel.js";
import type { CartItem } from "../models/cartModel.js";
import type { ProductVariant } from "../models/productModel.js";

interface AddProductToCartBody {
  productId: string;
  quantity: number;
  variantSku: string;
}

interface ApplyCouponToCartBody {
  couponName: string;
}

interface SkuParams {
  [key: string]: string;
  sku: string;
}

interface UpdateCartProductCountBody {
  quantity: number;
}

interface PopulatedCartProduct {
  variants: ProductVariant[];
}

type PopulatedCartItem = Omit<CartItem, "product"> & {
  product: PopulatedCartProduct;
};

const getAuthenticatedUserId = (req: Request): Types.ObjectId => {
  const userId = req.user?._id;

  if (!userId) {
    throw new ApiError("Authentication required", 401);
  }

  return userId;
};

// @desc      Add product to cart
// @route     POST /api/v1/cart
// @access    Private/User
export const addProductToCart: RequestHandler<
  Record<string, never>,
  unknown,
  AddProductToCartBody
> = asyncHandler(async (req, res, next) => {
  const { productId, quantity, variantSku } = req.body;
  const userId = getAuthenticatedUserId(req);

  const product = await Product.findById(productId, { isDeleted: false });
  if (!product) {
    next(new ApiError(`No Product found for this id: ${productId}`, 404));
    return;
  }

  const variant = product.variants.find((item) => item.sku === variantSku);
  if (!variant) {
    next(
      new ApiError(`No Product variant found for this sku: ${variantSku}`, 404),
    );
    return;
  }

  const availableQuantity = quantity > variant.stock ? variant.stock : quantity;

  // Check if cart exists for logged user
  let cart = await Cart.findOne({ user: userId });

  if (cart) {
    // Check if product with same variant exists in cart
    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId && item.variantSku === variantSku,
    );

    if (itemIndex > -1) {
      // Update quantity if item exists
      const item = cart.items[itemIndex];
      if (!item) {
        next(
          new ApiError(
            `No Product cart item found for sku: ${variantSku}`,
            404,
          ),
        );
        return;
      }

      item.quantity = availableQuantity;
    } else {
      // Add new item if it doesn't exist
      cart.items.push({
        image: variant.images[0]?.url,
        price: variant.price,
        product: product._id,
        quantity: availableQuantity,
        title: product.title,
        variant: {
          attributes: variant.attributes,
          sku: variant.sku,
        },
        variantSku,
      });
    }
  } else {
    // Create new cart if it doesn't exist
    cart = await Cart.create({
      items: [
        {
          image: variant.images[0]?.url,
          price: variant.price,
          product: product._id,
          quantity: availableQuantity,
          title: product.title,
          variant: {
            attributes: variant.attributes,
            sku: variant.sku,
          },
          variantSku,
        },
      ],
      user: userId,
    });
  }

  cart = await cart.save();

  res.status(200).json({
    data: cart,
    message: "Product added successfully to your cart",
    numOfCartItems: cart.items.length,
    status: "success",
  });
});

// @desc      Update product quantity in cart
// @route     PUT /api/v1/cart/:sku
// @access    Private/User
export const updateCartProductCount: RequestHandler<
  SkuParams,
  unknown,
  UpdateCartProductCountBody
> = asyncHandler(async (req, res, next) => {
  const { sku } = req.params;
  const { quantity: count } = req.body;
  const userId = getAuthenticatedUserId(req);

  // Check if cart exists for logged user
  let cart = await Cart.findOne({ user: userId }).populate({
    path: "items.product",
    select: "variants",
  });

  if (!cart) {
    next(new ApiError(`No cart exist for this user: ${userId}`, 404));
    return;
  }

  // Find item with matching variant SKU
  const itemIndex = cart.items.findIndex((item) => sku === item.variantSku);
  if (itemIndex > -1) {
    const item = cart.items[itemIndex] as unknown as PopulatedCartItem;
    const variant = item.product.variants.find(
      (productVariant) => productVariant.sku === sku,
    );

    if (!variant) {
      next(new ApiError(`No Product variant found for sku: ${sku}`, 404));
      return;
    }

    // Update quantity with stock limit
    item.quantity = count > variant.stock ? variant.stock : count;
  } else {
    next(new ApiError(`No Product cart item found for sku: ${sku}`, 404));
    return;
  }

  cart = await cart.save();
  cart.depopulate("items.product");

  res.status(200).json({
    data: cart,
    numOfCartItems: cart.items.length,
    status: "success",
  });
});

// @desc      Get logged user cart
// @route     GET /api/v1/cart
// @access    Private/User
export const getLoggedUserCart: RequestHandler = asyncHandler(
  async (req, res, next) => {
    const userId = getAuthenticatedUserId(req);
    const cart = await Cart.findOne({ user: userId });

    if (!cart) {
      next(new ApiError(`No cart exist for this user: ${userId}`, 404));
      return;
    }

    res.status(200).json({
      data: cart,
      numOfCartItems: cart.items.length,
      status: "success",
    });
  },
);

// @desc      Remove product from cart
// @route     DELETE /api/v1/cart/:sku
// @access    Private/User
export const removeCartProduct: RequestHandler<SkuParams> = asyncHandler(
  async (req, res, next) => {
    const { sku } = req.params;
    const userId = getAuthenticatedUserId(req);

    let cart = await Cart.findOneAndUpdate(
      { user: userId },
      {
        $pull: { items: { variantSku: sku } },
      },
      { new: true },
    );

    if (!cart) {
      next(new ApiError(`No cart exist for this user: ${userId}`, 404));
      return;
    }

    cart = await cart.save();

    res.status(200).json({
      data: cart,
      numOfCartItems: cart.items.length,
      status: "success",
    });
  },
);

// @desc      Clear logged user cart
// @route     DELETE /api/v1/cart
// @access    Private/User
export const clearLoggedUserCart: RequestHandler = asyncHandler(
  async (req, res) => {
    const userId = getAuthenticatedUserId(req);

    await Cart.findOneAndDelete({ user: userId });
    res.status(204).send();
  },
);

// @desc      Apply coupon to logged user cart
// @route     PUT /api/v1/cart/applyCoupon
// @access    Private/User
export const applyCouponToCart: RequestHandler<
  Record<string, never>,
  unknown,
  ApplyCouponToCartBody
> = asyncHandler(async (req, res, next) => {
  const { couponName } = req.body;
  const userId = getAuthenticatedUserId(req);

  // Get current user cart
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    next(new ApiError(`No cart exist for this user: ${userId}`, 404));
    return;
  }

  // Get coupon by name and check if it's valid and not expired
  const coupon = await Coupon.findOne({
    active: true,
    expire: { $gt: Date.now() },
    name: couponName,
  });

  if (!coupon) {
    next(new ApiError("Coupon is invalid or has expired", 400));
    return;
  }

  cart.coupon = coupon.name;
  cart.couponValue = coupon.discount;
  cart = await cart.save();

  res.status(200).json({
    coupon: coupon.name,
    data: cart,
    numOfCartItems: cart.items.length,
    status: "success",
  });
});
