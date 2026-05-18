import { Schema, model, Document } from "mongoose";

export interface IRestaurant {
  name: string;
  deletedAt: Date | null;
}

export interface IRestaurantDocument extends IRestaurant, Document {}

const restaurantSchema = new Schema<IRestaurantDocument>(
  {
    name: { type: String, required: true, trim: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Restaurant = model<IRestaurantDocument>("Restaurant", restaurantSchema);
