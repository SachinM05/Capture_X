import DatabaseConnection from '../config/database';
import { Product } from '../types/database';
import { ObjectId } from 'mongodb';

export class ProductService {
  private db = DatabaseConnection.getInstance();

  async createProduct(productData: Omit<Product, '_id'>): Promise<Product> {
    try {
      const collection = this.db.getProductsCollection();
      const now = new Date();
      
      const productToInsert = {
        ...productData,
        createdAt: now,
        updatedAt: now
      };

      const result = await collection.insertOne(productToInsert);
      return { ...productToInsert, _id: result.insertedId };
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }

  async getProductById(id: string): Promise<Product | null> {
    try {
      const collection = this.db.getProductsCollection();
      return await collection.findOne({ _id: new ObjectId(id) });
    } catch (error) {
      console.error('Error finding product by id:', error);
      throw error;
    }
  }

  async getProductByName(productname: string): Promise<Product | null> {
    try {
      const collection = this.db.getProductsCollection();
      return await collection.findOne({ productname });
    } catch (error) {
      console.error('Error finding product by name:', error);
      throw error;
    }
  }

  async updateProduct(id: string, updateData: Partial<Product>): Promise<Product | null> {
    try {
      const collection = this.db.getProductsCollection();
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
      console.error('Error updating product:', error);
      throw error;
    }
  }

  async deleteProduct(id: string): Promise<boolean> {
    try {
      const collection = this.db.getProductsCollection();
      const result = await collection.deleteOne({ _id: new ObjectId(id) });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }

  async getAllProducts(): Promise<Product[]> {
    try {
      const collection = this.db.getProductsCollection();
      return await collection.find({}).toArray();
    } catch (error) {
      console.error('Error getting all products:', error);
      throw error;
    }
  }

  async getProductsByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]> {
    try {
      const collection = this.db.getProductsCollection();
      return await collection.find({
        price: { $gte: minPrice, $lte: maxPrice }
      }).toArray();
    } catch (error) {
      console.error('Error getting products by price range:', error);
      throw error;
    }
  }
}