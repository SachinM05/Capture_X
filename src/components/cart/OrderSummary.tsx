import React from 'react';
import { Cart } from '../../types';

interface OrderSummaryProps {
  cart: Cart;
  showCheckoutButton?: boolean;
  onCheckout?: () => void;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ 
  cart, 
  showCheckoutButton = true, 
  onCheckout 
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const shipping = cart.total > 100 ? 0 : 15.99;
  const tax = cart.total * 0.08;
  const finalTotal = cart.total + shipping + tax;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
      
      <div className="space-y-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal ({cart.itemCount} items)</span>
          <span className="font-semibold">{formatPrice(cart.total)}</span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Shipping</span>
          <span className="font-semibold">
            {shipping === 0 ? 'Free' : formatPrice(shipping)}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-gray-600">Tax</span>
          <span className="font-semibold">{formatPrice(tax)}</span>
        </div>
        
        <hr className="border-gray-200" />
        
        <div className="flex justify-between text-lg">
          <span className="font-bold">Total</span>
          <span className="font-bold text-blue-600">{formatPrice(finalTotal)}</span>
        </div>
        
        {cart.total > 0 && cart.total <= 100 && (
          <p className="text-sm text-orange-600 bg-orange-50 p-2 rounded">
            Add {formatPrice(100 - cart.total)} more for free shipping!
          </p>
        )}
      </div>
      
      {showCheckoutButton && onCheckout && cart.items.length > 0 && (
        <button
          onClick={onCheckout}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mt-6"
        >
          Proceed to Checkout
        </button>
      )}
    </div>
  );
};

export default OrderSummary;