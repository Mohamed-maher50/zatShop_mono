import type { RequestHandler } from "express";

import asyncHandler from "express-async-handler";

import { ApiError } from "../utils/apiError.js";
import Cart from "../models/cartModel.js";
import Coupon from "../models/couponModel.js";
import Product from "../models/productModel.js";
import type { CartItem } from "../models/cartModel.js";
import type { ProductVariant } from "../models/productModel.js";
import { getAuthenticatedUserId, notFoundApiError } from "../utils/utils.js";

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

  const product = await Product.findOne({
    _id: productId,
    isDeleted: false,
  });

  if (!product)
    return next(
      new ApiError(`No Product found for this id: ${productId}`, 404),
    );

  const variant = product.variants.find((item) => item.sku === variantSku);

  if (!variant)
    return next(
      new ApiError(`No Product variant found for this sku: ${variantSku}`, 404),
    );

  if (variant.stock <= 0)
    return next(new ApiError("Product variant is out of stock", 400));

  const availableQuantity = quantity > variant.stock ? variant.stock : quantity;
  const cartItem = {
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
  };

  // Check if cart exists for logged user
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({
      items: [cartItem],
      user: userId,
    });
  } else {
    // Check if product with same variant exists in cart
    const itemIndex = cart.items.findIndex(
      (item) =>
        item.product.toString() === productId && item.variantSku === variantSku,
    );

    if (itemIndex > -1) {
      // Update quantity if item exists
      const item = cart.items[itemIndex];
      item.quantity = availableQuantity;
    } else cart.items.push(cartItem);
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
  let cart = await Cart.findOne({ user: userId })
    .populate({
      path: "items.product",
      select: "variants",
    })
    .orFail(notFoundApiError(`No cart exist for this user: ${userId}`, 404));
  // Find item with matching variant SKU
  const item = cart.items.find((item) => item.variantSku === sku);
  if (!item) {
    return next(
      new ApiError(`No Product cart item found for sku: ${sku}`, 404),
    );
  }
  const variant = (item as unknown as PopulatedCartItem).product.variants.find(
    (productVariant) => productVariant.sku === sku,
  );

  if (!variant)
    return next(new ApiError(`No Product variant found for sku: ${sku}`, 404));
  // Update quantity with stock limit
  item.quantity = Math.min(count, variant.stock);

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

// @desc      Remove product from cart
// @route     DELETE /api/v1/cart/:sku
// @access    Private/User
export const removeCartProduct: RequestHandler<SkuParams> = asyncHandler(
  async (req, res) => {
    const { sku } = req.params;
    const userId = getAuthenticatedUserId(req);

    let cart = await Cart.findOneAndUpdate(
      { user: userId },
      {
        $pull: { items: { variantSku: sku } },
      },
      { new: true },
    ).orFail(notFoundApiError(`No cart exist for this user: ${userId}`, 404));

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
> = asyncHandler(async (req, res) => {
  const { couponName } = req.body;
  const userId = getAuthenticatedUserId(req);

  // Get current user cart
  let cart = await Cart.findOne({ user: userId }).orFail(
    notFoundApiError(`No cart exist for this user: ${userId}`, 404),
  );
  // Get coupon by name and check if it's valid and not expired
  const coupon = await Coupon.findOne({
    active: true,
    expire: { $gt: Date.now() },
    name: couponName,
  }).orFail(notFoundApiError("Coupon is invalid or has expired", 404));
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
