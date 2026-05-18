import { Request, Response, NextFunction } from "express";
import { sendSuccess } from "../../lib/response";
import * as authService from "./auth.service";
import { RegisterDto, LoginDto } from "./auth.types";

export async function registerOperator(
  req: Request<Record<string, never>, unknown, RegisterDto>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.registerOperator(req.body);
    sendSuccess(res, result, 201);
  } catch (err) {
    next(err);
  }
}

export async function loginOperator(
  req: Request<Record<string, never>, unknown, LoginDto>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await authService.loginOperator(req.body);
    sendSuccess(res, result, 200);
  } catch (err) {
    next(err);
  }
}
