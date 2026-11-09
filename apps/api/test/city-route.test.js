import { expect, jest, test } from "@jest/globals";

jest.unstable_mockModule("../controllers/CityController.js", () => ({
  createCity: jest.fn(),
  deleteCity: jest.fn(),
  getCity: (req, res) => res.json({ cityId: req.params.id }),
  getCitys: (req, res) => res.json({ filter: req.filterObject }),
  updateCity: jest.fn(),
}));
jest.unstable_mockModule("../controllers/authController.js", () => ({
  allowedTo: () => jest.fn(),
  auth: (_req, res) => res.status(401).json({}),
}));

const { default: citiesRoute } = await import("../routes/CityRoute.js");

const get = (url) =>
  new Promise((resolve, reject) => {
    const req = { method: "GET", url, t: (key) => key };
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
    citiesRoute.handle(req, res, (error) => {
      if (error) reject(error);
      else resolve({ status: 404 });
    });
  });

const id = "507f1f77bcf86cd799439011";

test("routes a government city list to the list handler with its filter", async () => {
  expect(await get(`/by-government/${id}`)).toEqual({
    status: 200,
    body: { filter: { $and: [{ government_id: id }] } },
  });
});

test("keeps the unfiltered list and city detail public", async () => {
  expect(await get("/")).toEqual({ status: 200, body: { filter: undefined } });
  expect(await get(`/${id}`)).toEqual({ status: 200, body: { cityId: id } });
});

test("rejects an invalid government ID", async () => {
  expect(await get("/by-government/invalid")).toMatchObject({ status: 400 });
});
