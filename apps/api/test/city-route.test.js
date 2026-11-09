import { expect, jest, test } from "@jest/globals";
import express from "express";

jest.unstable_mockModule("../controllers/CityController.js", () => ({
  createCity: jest.fn(),
  deleteCity: jest.fn(),
  getCities: (req, res) => res.json({ filter: req.filterObject }),
  getCity: (req, res) => res.json({ cityId: req.params.id }),
  updateCity: jest.fn(),
}));
jest.unstable_mockModule("../controllers/authController.js", () => ({
  allowedTo: () => (_req, _res, next) => next(),
  auth: (req, res, next) => {
    if (req.authenticated) return next();
    return res.status(401).json({});
  },
}));

const { default: citiesRoute } = await import("../routes/CityRoute.js");
const { default: governmentRoute } =
  await import("../routes/GovernmentRoute.js");
const router = express.Router();
router.use("/cities", citiesRoute);
router.use("/governments", governmentRoute);

const get = (url, authenticated = false) =>
  new Promise((resolve, reject) => {
    const req = { authenticated, method: "GET", url, t: (key) => key };
    const res = {
      statusCode: 200,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        resolve({ status: this.statusCode, body });
      },
    };
    router.handle(req, res, (error) => {
      if (error) reject(error);
      else resolve({ status: 404 });
    });
  });

const id = "507f1f77bcf86cd799439011";

test("routes a government city list to the list handler with its filter", async () => {
  expect(await get(`/governments/${id}/cities`)).toEqual({
    status: 200,
    body: { filter: { $and: [{ government_id: id }] } },
  });
});

test("keeps the unfiltered list and city detail public", async () => {
  expect(await get("/cities")).toEqual({
    status: 200,
    body: { filter: undefined },
  });
  expect(await get(`/cities/${id}`)).toEqual({
    status: 200,
    body: { cityId: id },
  });
});

test("rejects an invalid government ID", async () => {
  expect(await get("/governments/invalid/cities")).toMatchObject({
    status: 400,
  });
});

test("does not expose the standalone city detail under a government", async () => {
  const cityId = "507f1f77bcf86cd799439012";
  expect(await get(`/governments/${id}/cities/${cityId}`, true)).toEqual({
    status: 404,
  });
});
