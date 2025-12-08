import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { Product } from '../types'; // Import Product type

// Define the shape of a product item in the wishlist
interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string; // This will map to product.imageUrl
  // Add any other relevant product properties
}

// Define the shape of the context
interface WishlistContextType {
  wishlistItems: WishlistItem[];
  addToWishlist: (product: Product) => void; // Accept Product directly
  removeFromWishlist: (itemId: string) => void;
  isItemInWishlist: (itemId: string) => boolean;
}

// Create the context
const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

// Provider component
export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);

  // Load wishlist items from localStorage on initial render
  useEffect(() => {
    const storedWishlist = localStorage.getItem('wishlistItems');
    if (storedWishlist) {
      setWishlistItems(JSON.parse(storedWishlist));
    }
  }, []);

  // Save wishlist items to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('wishlistItems', JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  const addToWishlist = (product: Product) => { // Accept Product directly
    const newItem: WishlistItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.imageUrl, // Map imageUrl to image
      // Add any other relevant product properties if needed
    };
    setWishlistItems((prevItems) => {
      // Check if item already exists to prevent duplicates
      if (prevItems.some(wishlistItem => wishlistItem.id === newItem.id)) {
        return prevItems;
      }
      return [...prevItems, newItem];
    });
  };

  const removeFromWishlist = (itemId: string) => {
    setWishlistItems((prevItems) =>
      prevItems.filter((item) => item.id !== itemId)
    );
  };

  const isItemInWishlist = (itemId: string): boolean => {
    return wishlistItems.some(item => item.id === itemId);
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, addToWishlist, removeFromWishlist, isItemInWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

// Custom hook to use the Wishlist context
export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
