import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  satang: integer("satang").notNull(),
  available: integer("available", { mode: "boolean" }).notNull().default(true),
});
