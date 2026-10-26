import { afterAll, expect, test } from "@jest/globals";
import request from "supertest";
import Stripe from "stripe";
import toobusy from "toobusy-js";

process.env.GOOGLE_CLIENT_ID = "test-client";
process.env.JWT_SECRET = "webhook-test";
process.env.JWT_EXPIRES_IN = "1h";
process.env.STRIPE_SECRET_KEY = "sk_test_placeholder";
process.env.STRIPE_WEBHOOK_SECRET = "whsec_test_placeholder";
process.env.NODE_ENV = "test";
const { app } = await import("../app.js");
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const payload = JSON.stringify({
  id: "evt_test",
  type: "audit.ping",
  data: { object: {} },
});
const signature = stripe.webhooks.generateTestHeaderString({
  payload,
  secret: process.env.STRIPE_WEBHOOK_SECRET,
});
afterAll(() => toobusy.shutdown());

test("accepts a correctly signed raw JSON webhook through the full app", async () => {
  const response = await request(app)
    .post("/webhook-checkout")
    .set("Content-Type", "application/json")
    .set("stripe-signature", signature)
    .send(payload);
  expect(response.status).toBe(200);
  expect(response.body).toEqual({ received: true });
});
test("rejects tampering even when JSON is still valid", async () => {
  const response = await request(app)
    .post("/webhook-checkout")
    .set("Content-Type", "application/json")
    .set("stripe-signature", signature)
    .send(payload + " ");
  expect(response.status).toBe(400);
});
test("rejects unsigned requests", async () => {
  const response = await request(app)
    .post("/webhook-checkout")
    .set("Content-Type", "application/json")
    .send(payload);
  expect(response.status).toBe(400);
});
test("continues parsing ordinary JSON API requests", async () => {
  const response = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: "invalid", password: "x" });
  expect(response.status).toBe(400);
  expect(response.body.errors["body.email"]).toBeDefined();
});
