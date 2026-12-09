import { Elysia, t } from "elysia";
import { getCatalogProducts } from "./catalog";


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
    details: t.Array(t.Object({
      field: t.Literal("available"),
      reason: t.Literal("invalid_value"),
    })),
  }),
});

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

export const app = new Elysia()
  .get("/health", () => ({ status: "ok" as const }), {
    response: t.Object({ status: t.Literal("ok") }),
  })
  .group("/api/v1/Product", (app) =>
    app
      .get("/", () => ({ data: listProducts() }), {
        response: {
          200: t.Object({
            data: t.Array(ProductSchema),
          }),
          422: ErrorResponseSchema,
        },
      })
      .get("/:id", ({ params, set }) => {
  try {
    return { data: getProductById(params.id) };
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
}, {
        response: {
          200: t.Object({ data: ProductSchema }),
          404: ErrorResponseSchema,
        },
      })
     .post(
  "/",
  ({ body, set }) => {
    try {
      set.status = 201;
      return {
        data: createProduct(body as CreateProductInput),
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
      201: t.Object({ data: ProductSchema }),
      409: ErrorResponseSchema,
      422: ErrorResponseSchema,
    },
  },
).get(
  "/api/v1/catalog/products",
  ({ query, set }) => {
    const value = query.available;
    if (value !== undefined && value !== "true" && value !== "false") {
      set.status = 422;
      return {
        error: {
          code: "VALIDATION_ERROR",
          message: "available must be true or false",
          details: [{ field: "available", reason: "invalid_value" }],
        },
      };
    }

    const available =
      value === undefined ? undefined : value === "true";
    return { data: getCatalogProducts(available) };
  },
  {
    query: t.Object({ available: t.Optional(t.String()) }),
    response: {
      200: CatalogListSchema,
      422: CatalogValidationErrorSchema,
    },
  },
)



