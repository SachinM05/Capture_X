import express from 'express';
import { ProductService } from '../services/productService';

const router = express.Router();
const productService = new ProductService();

// GET /api/products - Get all products
router.get('/', async (req, res) => {
  try {
    const products = await productService.getAllProducts();
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
});

// GET /api/products/:id - Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ message: 'Failed to fetch product' });
  }
});

// POST /api/products - Create new product
router.post('/', async (req, res) => {
  try {
    const { productname, price } = req.body;

    if (!productname || price === undefined) {
      return res.status(400).json({ message: 'Product name and price are required' });
    }

    if (typeof price !== 'number' || price < 0) {
      return res.status(400).json({ message: 'Price must be a positive number' });
    }

    const newProduct = await productService.createProduct({
      productname,
      price
    });

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ message: 'Failed to create product' });
  }
});

// PUT /api/products/:id - Update product
router.put('/:id', async (req, res) => {
  try {
    const { productname, price } = req.body;
    const updateData: any = {};

    if (productname) updateData.productname = productname;
    if (price !== undefined) {
      if (typeof price !== 'number' || price < 0) {
        return res.status(400).json({ message: 'Price must be a positive number' });
      }
      updateData.price = price;
    }

    const updatedProduct = await productService.updateProduct(req.params.id, updateData);
    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(updatedProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ message: 'Failed to update product' });
  }
});

// DELETE /api/products/:id - Delete product
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await productService.deleteProduct(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ message: 'Failed to delete product' });
  }
});

// GET /api/products/search/price-range - Get products by price range
router.get('/search/price-range', async (req, res) => {
  try {
    const { min, max } = req.query;
    
    if (!min || !max) {
      return res.status(400).json({ message: 'Both min and max price are required' });
    }

    const minPrice = parseFloat(min as string);
    const maxPrice = parseFloat(max as string);

    if (isNaN(minPrice) || isNaN(maxPrice)) {
      return res.status(400).json({ message: 'Min and max must be valid numbers' });
    }

    if (minPrice > maxPrice) {
      return res.status(400).json({ message: 'Min price cannot be greater than max price' });
    }

    const products = await productService.getProductsByPriceRange(minPrice, maxPrice);
    res.json(products);
  } catch (error) {
    console.error('Error searching products by price range:', error);
    res.status(500).json({ message: 'Failed to search products' });
  }
});

export default router;