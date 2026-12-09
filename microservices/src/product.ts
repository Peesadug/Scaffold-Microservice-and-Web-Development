import { randomUUID } from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { db } from "./db/client";
import { products } from "./db/schema";

export type Product = {
  id: string;
  code: string;
  name: string;
  satang: number;
  available: boolean;
};

export type CreateProductInput = {
  code: string;
  name: string;
  satang: number;
};

export type UpdateProductInput = {
  code: string;
  name: string;
  satang: number;
  available: boolean;
};

export class ProductServiceError extends Error {
  constructor(
    public readonly code: "NOT_FOUND" | "CODE_ALREADY_EXISTS" | "VALIDATION_ERROR",
    message: string,
    public readonly status: 404 | 409 | 422,
  ) {
    super(message);
    this.name = "ProductServiceError";
  }
}

function toProduct(row: typeof products.$inferSelect): Product {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    satang: row.satang,
    available: row.available,
  };
}

function validateText(value: string, field: string): void {
  if (value.trim().length === 0) {
    throw new ProductServiceError("VALIDATION_ERROR", `${field} must not be empty`, 422);
  }
}

function validateSatang(satang: number): void {
  if (!Number.isInteger(satang) || satang < 0) {
    throw new ProductServiceError("VALIDATION_ERROR", "satang must be a non-negative integer", 422);
  }
}

export function listProducts(): Product[] {
  return db.select().from(products).orderBy(asc(products.code)).all().map(toProduct);
}

export function getProductById(id: string): Product {
  const row = db.select().from(products).where(eq(products.id, id)).get();
  if (!row) {
    throw new ProductServiceError("NOT_FOUND", "Product not found", 404);
  }
  return toProduct(row);
}

export function createProduct(input: CreateProductInput): Product {
  validateText(input.code, "code");
  validateText(input.name, "name");
  validateSatang(input.satang);

  const existing = db.select({ id: products.id }).from(products)
    .where(eq(products.code, input.code)).get();
  if (existing) {
    throw new ProductServiceError("CODE_ALREADY_EXISTS", "Code already exists", 409);
  }

  const row = {
    id: randomUUID(),
    code: input.code.trim(),
    name: input.name.trim(),
    satang: input.satang,
    available: true,
  };
  db.insert(products).values(row).run();
  return row;
}

export function updateProduct(id: string, input: UpdateProductInput): Product {
  validateText(input.code, "code");
  validateText(input.name, "name");
  validateSatang(input.satang);

  const current = db.select({ id: products.id }).from(products)
    .where(eq(products.id, id)).get();
  if (!current) {
    throw new ProductServiceError("NOT_FOUND", "Product not found", 404);
  }

  const duplicate = db.select({ id: products.id }).from(products)
    .where(eq(products.code, input.code.trim())).get();
  if (duplicate && duplicate.id !== id) {
    throw new ProductServiceError("CODE_ALREADY_EXISTS", "Code already exists", 409);
  }

  db.update(products)
    .set({
      code: input.code.trim(),
      name: input.name.trim(),
      satang: input.satang,
      available: input.available,
    })
    .where(eq(products.id, id))
    .run();

  return getProductById(id);
}

export function deleteProduct(id: string): { id: string; deleted: true } {
  const current = db.select({ id: products.id }).from(products)
    .where(eq(products.id, id)).get();
  if (!current) {
    throw new ProductServiceError("NOT_FOUND", "Product not found", 404);
  }

  db.delete(products).where(eq(products.id, id)).run();
  return { id, deleted: true };
}
