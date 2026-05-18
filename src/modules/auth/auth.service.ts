import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Operator } from "../operator/operator.model";
import { Restaurant } from "../restaurant/restaurant.model";
import { AppError } from "../../lib/AppError";
import { env } from "../../config/env";
import { OWNER_CAPABILITIES } from "../../types/capabilities";
import { OperatorPayload } from "../../types/jwt";
import { RegisterDto, RegisterResult, LoginDto, LoginResult } from "./auth.types";

export async function registerOperator(dto: RegisterDto): Promise<RegisterResult> {
  const existing = await Operator.findOne({ email: dto.email, deletedAt: null });
  if (existing) {
    throw new AppError("EMAIL_TAKEN", "An account with this email already exists.", 409);
  }

  const hashedPassword = await bcrypt.hash(dto.password, 12);

  const restaurant = await Restaurant.create({ name: dto.restaurantName });

  const operator = await Operator.create({
    email: dto.email,
    password: hashedPassword,
    restaurantId: restaurant._id,
    capabilities: OWNER_CAPABILITIES,
  });

  const payload: OperatorPayload = {
    operatorId: operator._id.toString(),
    restaurantId: restaurant._id.toString(),
    capabilities: operator.capabilities,
  };

  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

  return {
    token,
    operator: {
      id: payload.operatorId,
      email: operator.email,
      restaurantId: payload.restaurantId,
      capabilities: operator.capabilities,
    },
  };
}

export async function loginOperator(dto: LoginDto): Promise<LoginResult> {
  const operator = await Operator.findOne({ email: dto.email, deletedAt: null });

  if (!operator) {
    throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const passwordMatch = await bcrypt.compare(dto.password, operator.password);

  if (!passwordMatch) {
    throw new AppError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const payload: OperatorPayload = {
    operatorId: operator._id.toString(),
    restaurantId: operator.restaurantId.toString(),
    capabilities: operator.capabilities,
  };

  const token = jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"],
  });

  return {
    token,
    operator: {
      id: payload.operatorId,
      email: operator.email,
      restaurantId: payload.restaurantId,
      capabilities: operator.capabilities,
    },
  };
}
