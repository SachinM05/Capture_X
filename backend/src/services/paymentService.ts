import DatabaseConnection from '../config/database';
import { Payment } from '../types/database';
import { ObjectId } from 'mongodb';

export class PaymentService {
  private db = DatabaseConnection.getInstance();

  async createPayment(paymentData: Omit<Payment, '_id'>): Promise<Payment> {
    try {
      const collection = this.db.getPaymentsCollection();
      const now = new Date();
      
      const paymentToInsert = {
        ...paymentData,
        createdAt: now,
        updatedAt: now
      };

      const result = await collection.insertOne(paymentToInsert);
      return { ...paymentToInsert, _id: result.insertedId };
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  }

  async getPaymentById(id: string): Promise<Payment | null> {
    try {
      const collection = this.db.getPaymentsCollection();
      return await collection.findOne({ _id: new ObjectId(id) });
    } catch (error) {
      console.error('Error finding payment by id:', error);
      throw error;
    }
  }

  async getPaymentByPaymentId(paymentId: string): Promise<Payment | null> {
    try {
      const collection = this.db.getPaymentsCollection();
      return await collection.findOne({ paymentId });
    } catch (error) {
      console.error('Error finding payment by payment id:', error);
      throw error;
    }
  }

  async updatePayment(id: string, updateData: Partial<Payment>): Promise<Payment | null> {
    try {
      const collection = this.db.getPaymentsCollection();
      const updateDoc = {
        ...updateData,
        updatedAt: new Date()
      };

      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: updateDoc },
        { returnDocument: 'after' }
      );

      return result;
    } catch (error) {
      console.error('Error updating payment:', error);
      throw error;
    }
  }

  async deletePayment(id: string): Promise<boolean> {
    try {
      const collection = this.db.getPaymentsCollection();
      const result = await collection.deleteOne({ _id: new ObjectId(id) });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Error deleting payment:', error);
      throw error;
    }
  }

  async getAllPayments(): Promise<Payment[]> {
    try {
      const collection = this.db.getPaymentsCollection();
      return await collection.find({}).toArray();
    } catch (error) {
      console.error('Error getting all payments:', error);
      throw error;
    }
  }

  async getPaymentsByStatus(status: Payment['status']): Promise<Payment[]> {
    try {
      const collection = this.db.getPaymentsCollection();
      return await collection.find({ status }).toArray();
    } catch (error) {
      console.error('Error getting payments by status:', error);
      throw error;
    }
  }

  async getPaymentsByUserId(userId: string): Promise<Payment[]> {
    try {
      const collection = this.db.getPaymentsCollection();
      return await collection.find({ userId }).toArray();
    } catch (error) {
      console.error('Error getting payments by user id:', error);
      throw error;
    }
  }

  async updatePaymentStatus(id: string, status: Payment['status']): Promise<Payment | null> {
    try {
      const collection = this.db.getPaymentsCollection();
      const result = await collection.findOneAndUpdate(
        { _id: new ObjectId(id) },
        { $set: { status, updatedAt: new Date() } },
        { returnDocument: 'after' }
      );

      return result;
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  }
}