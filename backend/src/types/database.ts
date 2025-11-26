// Database interfaces for CaptureX project
import { ObjectId } from 'mongodb';

export interface User {
  _id?: ObjectId;
  username: string;
  userid: string;
  password: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Product {
  _id?: ObjectId;
  productname: string;
  price: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Payment {
  _id?: ObjectId;
  paymentId: string;
  paymentType: string;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  amount?: number;
  userId?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Collection names as constants
export const COLLECTIONS = {
  USERS: 'users',
  PRODUCTS: 'products',
  PAYMENTS: 'payments'
} as const;