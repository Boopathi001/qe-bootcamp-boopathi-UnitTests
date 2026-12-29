import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";

let n = 0;
const newSession = () => `wishlist-routes-${Date.now()}-${n++}`;
const list = (s) => request(app).get(`/api/wishlist/${s}`);
const add = (s, productId) => request(app).post(`/api/wishlist/${s}/add`).send({ productId });
const remove = (s, productId) => request(app).post(`/api/wishlist/${s}/remove`).send({ productId });
const ids = (res) => res.body.items.map((p) => p.id);

describe("wishlist routes", () => {
  it("GET returns an empty wishlist for a new session", async () => {
    const res = await list(newSession());
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ items: [] });
  });

  it("add returns the saved product with name, price and image (AC4)", async () => {
    const res = await add(newSession(), 1);
    expect(res.status).toBe(200);
    expect(res.body.items[0]).toMatchObject({ id: 1, name: "Samsung Galaxy S24", price: 799 });
    expect(res.body.items[0].image).toMatch(/^https:/);
  });

  it("adding the same product twice keeps one entry (AC8)", async () => {
    const s = newSession();
    await add(s, 1);
    await add(s, 1);
    expect(ids(await list(s))).toEqual([1]);
  });

  it("add rejects an unknown product with 400 and keeps the list (AC9)", async () => {
    const s = newSession();
    await add(s, 1);
    const res = await add(s, 9999);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Product not found" });
    expect(ids(await list(s))).toEqual([1]);
  });

  it("add without a request body returns 400", async () => {
    const res = await request(app).post(`/api/wishlist/${newSession()}/add`);
    expect(res.status).toBe(400);
  });

  it("remove deletes only the targeted product", async () => {
    const s = newSession();
    await add(s, 1);
    await add(s, 3);
    const res = await remove(s, 1);
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual([3]);
  });

  it("remove of a non-member returns 200 and the unchanged list (AC10)", async () => {
    const s = newSession();
    await add(s, 1);
    const res = await remove(s, 3);
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual([1]);
  });

  it("remove without a request body changes nothing", async () => {
    const s = newSession();
    await add(s, 1);
    const res = await request(app).post(`/api/wishlist/${s}/remove`);
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual([1]);
  });

  it("each session sees only its own items (AC11)", async () => {
    const a = newSession();
    const b = newSession();
    await add(a, 1);
    await add(b, 3);
    expect(ids(await list(a))).toEqual([1]);
    expect(ids(await list(b))).toEqual([3]);
  });
});
