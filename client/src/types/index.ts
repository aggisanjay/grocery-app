export interface Product {
  id: string;
  _id?: string;
  name: string;
  description?: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  unit?: string;
  stock?: number;
  isOrganic?: boolean;
  rating?: number;
  reviewCount?: number;
  discount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Address {
  id?: string;
  _id?: string;
  label: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  isDefault?: boolean;
  lat?: number;
  lng?: number;
  name?: string;
  phone?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface StatusHistory {
  status: string;
  note?: string;
  timestamp: string;
}

export interface Order {
  id?: string;
  _id?: string;
  userId?: string;
  user?: { id?: string; _id?: string; name: string; email: string; phone?: string };
  items: OrderItem[];
  shippingAddress: Address;
  paymentMethod: string;
  subtotal: number;
  deliveryFee?: number;
  tax?: number;
  total: number;
  status: string;
  statusHistory: StatusHistory[];
  deliveryPartnerId?: string;
  deliveryPartner?: { id?: string; _id?: string; name: string; phone?: string; email?: string } | null;
  deliveryOtp?: string;
  liveLocation?: { lat: number; lng: number; updatedAt?: string } | null;
  isPaid?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role?: string;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicleType?: string;
  isActive?: boolean;
  avatar?: string;
}
