export type OperatorPayload = {
  operatorId: string;
  restaurantId: string;
  capabilities: string[];
};

export type CustomerPayload = {
  sessionId: string;
  restaurantId: string;
  tableId: string;
};
