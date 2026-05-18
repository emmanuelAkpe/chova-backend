import { Schema, model, Document } from "mongoose";
import { IOperator } from "./operator.types";

export interface IOperatorDocument extends IOperator, Document {}

const operatorSchema = new Schema<IOperatorDocument>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    restaurantId: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true },
    capabilities: [{ type: String }],
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Operator = model<IOperatorDocument>("Operator", operatorSchema);
