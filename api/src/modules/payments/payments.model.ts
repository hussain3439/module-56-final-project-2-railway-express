
import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

// Payment status
export type PaymentStatus =
  | "initiated"
  | "success"
  | "failed"
  | "cancelled";

// Currency type
export type Currency = "BDT";

// SSLCommerz IPN payload
export interface IPNPayload {
  [key: string]: unknown;
}

// Payment database document
export interface Payment {
  _id: ObjectId;
  bookingId: ObjectId;
  sslcommerzTransactionId: string;
  amount: number;
  currency: Currency;
  status: PaymentStatus;
  ipnReceived: boolean;
  ipnPayload?: IPNPayload;
  createdAt: Date;
  updatedAt: Date;
}
export const paymentCollcetion = db.collection<Payment>('payments')