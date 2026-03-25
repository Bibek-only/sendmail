import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import { ApiError } from "./apiError.js";
import { validEnv } from "../validator/envValidator.js";

const globalErrorHandler = (
  err: ApiError | Error,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const isDev = validEnv.NODE_ENV === "DEV";

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors ?? [],
      ...(isDev ? { stack: err.stack } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(422).json({
      success: false,
      message: "Validation failed",
      errors: err.issues.map((i) => ({
        field: i.path.join("."),
        message: i.message,
        code: i.code,
      })),
      ...(isDev ? { stack: err.stack } : {}),
    });
  }

  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload",
      errors: [],
      ...(isDev ? { stack: err.stack } : {}),
    });
  }

  if (isDev) console.error("Runtime Error:", err);

  return res.status(500).json({
    success: false,
    message: isDev
      ? err.message || "Internal Server Error"
      : "Internal Server Error",
    errors: [],
    ...(isDev ? { stack: err.stack } : {}),
  });
};

export { globalErrorHandler };
