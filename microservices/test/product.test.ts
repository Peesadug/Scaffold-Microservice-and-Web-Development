import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { app } from "../src/app";
import { db, sqlite } from "../src/db/client";
import { products } from "../src/db/schema";
import { eq } from "drizzle-orm";

const BASE_URL = "http://localhost/api/v1/Product";

async function request(path = "", init?: RequestInit): Promise<Response> {
  return app.handle(new Request(`${BASE_URL}${path}`, init));
}

beforeEach(() => {
  db.delete(products).run();
});

afterAll(() => {
  sqlite.close();
});

describe("Product API v1", () => {
  test("GET list returns an empty array", async () => {
    const response = await request();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ data: [] });
  });

  // Rollback Test ต้องอยู่ตรงนี้
  test("transaction rolls back when duplicate code is inserted", () => {
    const code = "rollback-test";

    expect(db.select().from(products).all()).toEqual([]);

    expect(() => {
      db.transaction((tx) => {
        tx.insert(products)
          .values({
            id: "rollback-001",
            code,
            name: "สมุดเล่มแรก",
            satang: 1000,
            available: true,
          })
          .run();

        tx.insert(products)
          .values({
            id: "rollback-002",
            code,
            name: "สมุดเล่มที่สอง",
            satang: 2000,
            available: true,
          })
          .run();
      });
    }).toThrow();

    const result = db
      .select()
      .from(products)
      .where(eq(products.code, code))
      .all();

    expect(result).toEqual([]);
  });

  // Test อื่น ๆ ต่อจากนี้

  test("POST creates a product and defaults available to true", async () => {
    const response = await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "notebook", name: "สมุด", satang: 12900 }),
    });

    expect(response.status).toBe(201);
    const body = await response.json();
    expect(body.data).toMatchObject({
      code: "notebook",
      name: "สมุด",
      satang: 12900,
      available: true,
    });
    expect(typeof body.data.id).toBe("string");
  });

  test("GET list sorts products by code", async () => {
    await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "B02", name: "หนังสือ B", satang: 20000 }),
    });
    await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "A01", name: "หนังสือ A", satang: 10000 }),
    });

    const response = await request();
    const body = await response.json();
    expect(body.data.map((item: { code: string }) => item.code)).toEqual(["A01", "B02"]);
  });

 test("GET by id returns 404 when product does not exist", async () => {
  const response = await request("/missing");
  expect(response.status).toBe(404);
});

  test("POST rejects duplicate code", async () => {
    const payload = { code: "pen", name: "ปากกา", satang: 1500 };
    await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const response = await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({error: { code: "CODE_ALREADY_EXISTS" },});
  });

  test("PUT updates a product", async () => {
    const created = await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "pen", name: "ปากกา", satang: 1500 }),
    });
    const { data } = await created.json();

    const response = await request(`/${data.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        code: "pen-blue",
        name: "ปากกาสีน้ำเงิน",
        satang: 1800,
        available: false,
      }),
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      data: {
        id: data.id,
        code: "pen-blue",
        name: "ปากกาสีน้ำเงิน",
        satang: 1800,
        available: false,
      },
    });
  });

  test("DELETE removes a product", async () => {
    const created = await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "eraser", name: "ยางลบ", satang: 800 }),
    });
    const { data } = await created.json();

    const response = await request(`/${data.id}`, { method: "DELETE" });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      data: { id: data.id, deleted: true },
    });

    const getResponse = await request(`/${data.id}`);
    expect(getResponse.status).toBe(404);
  });

  test("POST rejects an empty code", async () => {
    const response = await request("", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ code: "  ", name: "สมุด", satang: 1000 }),
    });

    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({error: { code: "VALIDATION_ERROR" },});
  });
});
