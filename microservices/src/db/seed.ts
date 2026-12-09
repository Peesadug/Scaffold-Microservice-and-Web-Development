import { eq } from "drizzle-orm";
import { db, sqlite } from "./client";
import { products } from "./schema";

try {
  const existing = db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.id, "demo-product-001"))
    .get();

  if (!existing) {
    db.insert(products)
      .values({
    id: "p001",
    code: "notebook",
    name: "สมุด",
    satang: 12900,
    available: true,
  })
      .run();
  }

  console.log("Seed data is ready.");
} finally {
  sqlite.close();
}
