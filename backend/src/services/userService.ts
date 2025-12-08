import DatabaseConnection from '../config/database';
import { User } from '../types/database';
import { ObjectId } from 'mongodb';

export class UserService {
  private db = DatabaseConnection.getInstance();

  async createUser(userData: Omit<User, '_id'>): Promise<User> {
    try {
      const collection = this.db.getUsersCollection();
      const now = new Date();
      
      const userToInsert = {
        ...userData,
        createdAt: now,
        updatedAt: now
      };

      const result = await collection.insertOne(userToInsert);
      return { ...userToInsert, _id: result.insertedId };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async getUserByUsername(username: string): Promise<User | null> {
    try {
      const collection = this.db.getUsersCollection();
      return await collection.findOne({ username });
    } catch (error) {
      console.error('Error finding user by username:', error);
      throw error;
    }
  }

  async getUserByUserId(userid: string): Promise<User | null> {
    try {
      const collection = this.db.getUsersCollection();
      return await collection.findOne({ userid });
    } catch (error) {
      console.error('Error finding user by userid:', error);
      throw error;
    }
  }

  async updateUser(id: string, updateData: Partial<User>): Promise<User | null> {
    try {
      const collection = this.db.getUsersCollection();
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
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async deleteUser(id: string): Promise<boolean> {
    try {
      const collection = this.db.getUsersCollection();
      const result = await collection.deleteOne({ _id: new ObjectId(id) });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  async getAllUsers(): Promise<User[]> {
    try {
      const collection = this.db.getUsersCollection();
      return await collection.find({}).toArray();
    } catch (error) {
      console.error('Error getting all users:', error);
      throw error;
    }
  }
}