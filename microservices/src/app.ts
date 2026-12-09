
import { Elysia, t } from "elysia";
import { authDemoRoutes } from "./auth";

import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  ProductServiceError,
  updateProduct,
  type CreateProductInput,
} from "./product";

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
  // Week 7 Authentication Demo
  .use(authDemoRoutes)

  // Health Check
  .get("/health", () => ({ status: "ok" as const }), {
    response: t.Object({ status: t.Literal("ok") }),
  })

  // Product API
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

      .get(
        "/:id",
        ({ params, set }) => {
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
        },
        {
          response: {
            200: t.Object({ data: ProductSchema }),
            404: ErrorResponseSchema,
          },
        },
      )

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
      )

      .put(
        "/:id",
        ({ params, body }) => ({
          data: updateProduct(params.id, body),
        }),
        {
          body: UpdateProductSchema,
          response: {
            200: t.Object({ data: ProductSchema }),
            404: ErrorResponseSchema,
            409: ErrorResponseSchema,
            422: ErrorResponseSchema,
          },
        },
      )

      .delete(
        "/:id",
        ({ params }) => ({
          data: deleteProduct(params.id),
        }),
        {
          response: {
            200: t.Object({
              data: t.Object({
                id: t.String(),
                deleted: t.Literal(true),
              }),
            }),
            404: ErrorResponseSchema,
          },
        },
      ),
  )

  // Error Handler
  .onError(({ code, error, set }) => {
    console.log("ON ERROR CALLED:", code, error);

    const productError = error as ProductServiceError;

    if ((error as Error).name === "ProductServiceError") {
      set.status = productError.status;
      set.headers["content-type"] = "application/json";

      return {
        error: {
          code: productError.code,
          message: productError.message,
        },
      };
    }

    if (code === "VALIDATION") {
      set.status = 422;
      set.headers["content-type"] = "application/json";

      return {
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid request data",
        },
      };
    }

    set.status = 500;
    set.headers["content-type"] = "application/json";

    return {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal server error",
      },
    };
  });
