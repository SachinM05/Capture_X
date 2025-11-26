import { MongoClient, Db, Collection } from 'mongodb';
import { User, Product, Payment, COLLECTIONS } from '../types/database';

class DatabaseConnection {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private static instance: DatabaseConnection;

  private constructor() {}

  public static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  public async connect(): Promise<void> {
    try {
      const uri = process.env.MONGODB_URI;
      const dbName = process.env.DATABASE_NAME;

      if (!uri) {
        throw new Error('MongoDB URI not found in environment variables');
      }

      this.client = new MongoClient(uri);
      await this.client.connect();
      this.db = this.client.db(dbName);
      
      console.log('✅ Successfully connected to MongoDB Atlas');
    } catch (error) {
      console.error('❌ Error connecting to MongoDB:', error);
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      console.log('Disconnected from MongoDB');
    }
  }

  public getDatabase(): Db {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  public getUsersCollection(): Collection<User> {
    return this.getDatabase().collection<User>(COLLECTIONS.USERS);
  }

  public getProductsCollection(): Collection<Product> {
    return this.getDatabase().collection<Product>(COLLECTIONS.PRODUCTS);
  }

  public getPaymentsCollection(): Collection<Payment> {
    return this.getDatabase().collection<Payment>(COLLECTIONS.PAYMENTS);
  }

  public async isConnected(): Promise<boolean> {
    try {
      if (!this.client) return false;
      await this.client.db('admin').admin().ping();
      return true;
    } catch {
      return false;
    }
  }
}

export default DatabaseConnection;