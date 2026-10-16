export interface Cart {
  _id: string;
  items: Array<CartResponseItem>;
  user: string;
  subtotal: 3898;
  createdAt: string;
  updatedAt: string;
  totalPriceAfterDiscount: number;
  coupon?: string;
  couponValue?: number;
}
export interface CartResponseItem {
  title: string;
  product: string;
  image: string;
  quantity: number;
  price: number;
  subtotal: number;
  createdAt: string;
  updatedAt: string;
}
export interface CartResponse {
  status: "success";
  numOfCartItems: number;
  data: Cart;
}
