export type Role = 'ADMIN'| 'SELLER' | 'CUSTOMER';
export type OrderStatus = 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'PLACED';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';
export type PaymentMethod = 'COD'|'UPI'|'PAYTEM'|'ONLINE';
export type ShipmentStatus = 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';





export interface AuthResponse{
    accessToken:string;
    refreshToken:string
}
export interface RegisterRequest{
    name:string;
    email:string;
    password:string;
    phonNum:string;
    role:Role;

}

export interface LoginRequest{
    email:string;
    password:string;
}
export interface RegisterResponse{
    userId:string;
    name:string;
    email:string;
    phonNum:string;
    role:Role;

}


export interface ImageResponse {
  id: number;
  fileName: string;
  fileType: string;
  fileUrl: string;
}
 
export interface UserResponse {
  userId?: string;
  id?: string;
  name: string;
  email: string;
  phoneNum: string;
  role: Role;
  profileImage?: ImageResponse;
}
 
export interface ProductResponse {
isWishlisted: any;
  prodId: number;
  prodName: string;
  description: string;
  price: number;
  quantity: number;
  sellerId?: string;
  userId?: string;
  sellerName: string;
  images?: string[];
}


 
export interface ProductRequest {
  prodName: string;
  description: string;
  price: number;
  quantity: number;
}
 
export interface CartItemResponse {
  id: number;
  quantity: number;
  itemTotal: number;
  product: ProductResponse;
}
 
export interface CartResponse {
  cartId: number;
  items: CartItemResponse[];
  grandTotal: number;
}
 
export interface AddressRequest {
  state: string;
  city: string;
  country: string;
  pincode: string;
  street: string;
  houseNumber: string;
  landmark: string;
  addressType: 'HOME' ;
  area: string;
  latitude?: number;
  longitude?: number;
}
 
export interface AddressResponse {
  id: number;
  state: string;
  city: string;
  country: string;
  pincode: string;
  street: string;
  houseNumber: string;
  landmark: string;
  addressType: 'HOME';
  latitude: number;
  longitude: number;
  area: string;
}
 

export interface OrderItemResponse {
  id: number;
  productName: string;
  quantity: number;
  price: number;
  itemTotal: number;
}
 
export interface OrderResponse {
  orderId: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  orderTotal: number;
  items: OrderItemResponse[];
  address: AddressResponse;
  shipment: ShipmentResponse[];
}
 
export interface OrderRequest {
  addressId?: number;
  address?: AddressRequest;
  paymentMethod: PaymentMethod;
}

export interface SellerSalesReport {
  sellerId: string;
  soldProducts: ProductResponse[];
  totalSalesAmount: number;
  totalQuantitySold: number;
}
export interface CheckAuthResponse{
  email:string;
  role: Role;
  userId: string;
  name: string;
  phoneNum: string;
 

}
export interface ShipmentResponse {
  shipmentId:  number;
  sellerName :  string;
  sellerEmail: string;
  sellerAddress: AddressResponse;
   customerAddress: AddressResponse;
   distance: number;
   estimatedDeliveryTimeHours: number;
   estimatedDeliveryDate : Date;
     status : string;
   shipmentAmount: number;
    items: ShipmentItemResponse[];
     createdAt: Date;
}



export interface ShipmentItemResponse {

 productId :  number;
 productName: string;
 description: string;
  quantity : number;
  price: number;
   totalPrice: number;


}




