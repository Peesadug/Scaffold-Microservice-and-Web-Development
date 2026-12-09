import { Elysia, t } from "elysia";

import { authDemoRoutes } from "./auth";
import { getCatalogProducts } from "./catalog";

import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  ProductServiceError,
  updateProduct,
} from "./product";

// ==============================
// Product Schemas
// ==============================

const ProductSchema = t.Object({
  id: t.String(),
  code: t.String(),
  name: t.String(),
  satang: t.Integer(),
  available: t.Boolean(),
});

const ErrorResponseSchema = t.Object({
  error: t.Object({
    code: t.String(),
    message: t.String(),
  }),
});

const CreateProductSchema = t.Object({
  code: t.String(),
  name: t.String(),
  satang: t.Integer({ minimum: 0 }),
});

const UpdateProductSchema = t.Object({
  code: t.String(),
  name: t.String(),
  satang: t.Integer({ minimum: 0 }),
  available: t.Boolean(),
});

// ==============================
// Catalog Schemas
// ==============================

const CatalogProductSchema = t.Object({
  id: t.String(),
  name: t.String(),
  priceSatang: t.Number({ minimum: 0 }),
  available: t.Boolean(),
});

const CatalogListSchema = t.Object({
  data: t.Array(CatalogProductSchema),
});

const CatalogValidationErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("VALIDATION_ERROR"),
    message: t.Literal("available must be true or false"),
    details: t.Array(
      t.Object({
        field: t.Literal("available"),
        reason: t.Literal("invalid_value"),
      }),
    ),
  }),
});

// ==============================
// App
// ==============================

export const app = new Elysia()

  // Week 7 Authentication Demo
  .use(authDemoRoutes)

  // Health Check
  .get(
    "/health",
    () => ({ status: "ok" as const }),
    {
      response: t.Object({
        status: t.Literal("ok"),
      }),
    },
  )

  // ==============================
  // Product API
  // ==============================

  .group("/api/v1/Product", (app) =>
    app

      // GET: List Products
      .get(
        "/",
        () => ({
          data: listProducts(),
        }),
        {
          response: {
            200: t.Object({
              data: t.Array(ProductSchema),
            }),
            422: ErrorResponseSchema,
          },
        },
      )

      // GET: Product by ID
      .get(
        "/:id",
        ({ params, set }) => {
          try {
            return {
              data: getProductById(params.id),
            };
          } catch (error) {
            if (error instanceof ProductServiceError) {
              set.status = error.status;

              return {
                error: {
                  code: error.code,
                  message: error.message,
                },
              };
            }

            throw error;
          }
        },
        {
          response: {
            200: t.Object({
              data: ProductSchema,
            }),
            404: ErrorResponseSchema,
          },
        },
      )

      // POST: Create Product
      .post(
        "/",
        ({ body, set }) => {
          try {
            const product = createProduct(body);

            set.status = 201;

            return {
              data: product,
            };
          } catch (error) {
            if (error instanceof ProductServiceError) {
              set.status = error.status;

              return {
                error: {
                  code: error.code,
                  message: error.message,
                },
              };
            }

            throw error;
          }
        },
        {
          body: CreateProductSchema,
          response: {
            201: t.Object({
              data: ProductSchema,
            }),
            409: ErrorResponseSchema,
            422: ErrorResponseSchema,
          },
        },
      )

      // PUT: Update Product
      .put(
        "/:id",
        ({ params, body, set }) => {
          try {
            return {
              data: updateProduct(params.id, body),
            };
          } catch (error) {
            if (error instanceof ProductServiceError) {
              set.status = error.status;

              return {
                error: {
                  code: error.code,
                  message: error.message,
                },
              };
            }

            throw error;
          }
        },
        {
          body: UpdateProductSchema,
          response: {
            200: t.Object({
              data: ProductSchema,
            }),
            404: ErrorResponseSchema,
            409: ErrorResponseSchema,
            422: ErrorResponseSchema,
          },
        },
      )

      // DELETE: Delete Product
      .delete(
        "/:id",
        ({ params, set }) => {
          try {
            return {
              data: deleteProduct(params.id),
            };
          } catch (error) {
            if (error instanceof ProductServiceError) {
              set.status = error.status;

              return {
                error: {
                  code: error.code,
                  message: error.message,
                },
              };
            }

            throw error;
          }
        },
        {
          response: {
            200: t.Object({
              data: t.Object({
                id: t.String(),
                deleted: t.Boolean(),
              }),
            }),
            404: ErrorResponseSchema,
          },
        },
      ),
  )

  // ==============================
  // Catalog API
  // ==============================

  .get(
    "/api/v1/catalog/products",
    ({ query, set }) => {
      const value = query.available;

      if (
        value !== undefined &&
        value !== "true" &&
        value !== "false"
      ) {
        set.status = 422;

        return {
          error: {
            code: "VALIDATION_ERROR" as const,
            message: "available must be true or false" as const,
            details: [
              {
                field: "available" as const,
                reason: "invalid_value" as const,
              },
            ],
          },
        };
      }

      const available =
        value === undefined ? undefined : value === "true";

      return {
        data: getCatalogProducts(available),
      };
    },
    {
      query: t.Object({
        available: t.Optional(t.String()),
      }),
      response: {
        200: CatalogListSchema,
        422: CatalogValidationErrorSchema,
      },
    },
  );
