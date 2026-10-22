import { CityModel } from "../models/CitiesModel.js";
import * as factory from "./handlersFactory.js";

// @desc      Get all coupons
// @route     GET /api/v1/coupons
// @access    Private/Admin/Manager
export const getCitys = factory.getAll(CityModel);

// @desc      Get specific coupon by id
// @route     GET /api/v1/coupons/:id
// @access    Private/Admin/Manager
export const getCity = factory.getOne(CityModel);

// @desc      Create coupon
// @route     POST /api/v1/coupons
// @access    Private/Admin/Manager
export const createCity = factory.createOne(CityModel);

// @desc      Update coupon
// @route     PATCH /api/v1/coupons/:id
// @access    Private/Admin/Manager
export const updateCity = factory.updateOne(CityModel);

// @desc     Delete coupon
// @route    DELETE /api/v1/coupons/:id
// @access   Private/Admin/Manager
export const deleteCity = factory.deleteOne(CityModel);
