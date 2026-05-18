import { Request, Response, NextFunction } from "express";
import { AnyZodObject } from "zod";
import { AppError } from "../lib/AppError";

export function validate(schema: AnyZodObject) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({ body: req.body });
    if (!result.success) {
      const message = result.error.errors[0]?.message ?? "Validation error";
      next(new AppError("VALIDATION_ERROR", message, 422));
      return;
    }
    req.body = result.data["body"] as Record<string, unknown>;
    next();
  };
}
