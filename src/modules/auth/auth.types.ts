import { Capability } from "../../types/capabilities";

export type RegisterDto = {
  email: string;
  password: string;
  restaurantName: string;
};

export type RegisterResult = {
  token: string;
  operator: {
    id: string;
    email: string;
    restaurantId: string;
    capabilities: Capability[];
  };
};

export type LoginDto = {
  email: string;
  password: string;
};

export type LoginResult = {
  token: string;
  operator: {
    id: string;
    email: string;
    restaurantId: string;
    capabilities: Capability[];
  };
};
