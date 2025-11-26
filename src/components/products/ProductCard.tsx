import React from 'react';
import { ShoppingCart, Eye, Heart } from 'lucide-react'; // Import Heart icon
import { Product } from '../../types';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { useWishlist } from '../../context/WishlistContext'; // Import useWishlist
import { Link } from 'react-router-dom';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const { addToast } = useToast();
  const { addToWishlist, removeFromWishlist, isItemInWishlist } = useWishlist(); // Get context functions

  const handleAddToCart = () => {
    addToCart(product);
    addToast('success', `${product.name} added to cart!`);
  };

  const handleAddToWishlist = () => {
    addToWishlist(product);
    addToast('success', `${product.name} added to wishlist!`);
  };

  const handleRemoveFromWishlist = () => {
    removeFromWishlist(product.id);
    addToast('success', `${product.name} removed from wishlist!`);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const isInWishlist = isItemInWishlist(product.id); // Check if item is in wishlist

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 group">
      <div className="relative overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-4 left-4">
          <span className="bg-blue-600 text-white px-2 py-1 rounded-md text-xs font-medium capitalize">
            {product.category}
          </span>
        </div>
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <Link
            to={`/product/${product.id}`}
            className="bg-white p-2 rounded-full shadow-lg hover:bg-gray-50 transition-colors"
          >
            <Eye className="w-4 h-4 text-gray-700" />
          </Link>
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {product.name}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-blue-600">
            {formatPrice(product.price)}
          </span>
          <div className="flex items-center space-x-2"> {/* Container for buttons */}
            <button
              onClick={handleAddToCart}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-blue-700 transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>
            {/* Wishlist Button */}
            <button
              onClick={isInWishlist ? handleRemoveFromWishlist : handleAddToWishlist}
              className={`p-2 rounded-lg transition-colors ${
                isInWishlist
                  ? 'bg-red-500 hover:bg-red-600 text-white' // Style for remove from wishlist
                  : 'bg-gray-200 hover:bg-gray-300 text-gray-700' // Style for add to wishlist
              }`}
            >
              <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
