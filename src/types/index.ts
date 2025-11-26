export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  [key: string]: any;
}

export interface CustomerDetails {
  name: string;
  address: string;
  city: string;
  pincode?: string | number;
  phone: string;
  email?: string;
}

export interface Order {
  items: CartItem[];
  total: number; // subtotal before shipping & tax
  paymentMethod: 'cod' | 'upi' | 'card' | string;
  customerDetails: CustomerDetails;
  [key: string]: any;
}
export interface User {
  id: string;
  email: string;
  name: string;
  role?: 'user' | 'admin';
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  features?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
  itemCount: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  customerDetails: CustomerDetails;
  paymentMethod: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  createdAt: string;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}