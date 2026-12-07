export type OrderEmailItem = {
  productName: string;
  qtyPerBox: number | null;
  boxes: number;
  extraUnits: number;
};

export type OrderEmailInput = {
  orderRef: string;
  accountName: string;
  placedByName: string;
  deliveryAddress: string | null;
  deliveryInstructions: string | null;
  items: OrderEmailItem[];
  orderUrl: string;
};
