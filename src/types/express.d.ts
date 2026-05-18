import { OperatorPayload, CustomerPayload } from "./jwt";

declare global {
  namespace Express {
    interface Request {
      operator?: OperatorPayload;
      customer?: CustomerPayload;
    }
  }
}
