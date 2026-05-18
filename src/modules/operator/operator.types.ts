import { Types } from "mongoose";
import { Capability } from "../../types/capabilities";

export interface IOperator {
  email: string;
  password: string;
  restaurantId: Types.ObjectId;
  capabilities: Capability[];
  deletedAt: Date | null;
}
