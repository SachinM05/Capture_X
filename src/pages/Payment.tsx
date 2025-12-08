import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Truck, Shield, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Order } from '../types';

const Payment: React.FC = () => {
  const { clearCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  
  const [orderData, setOrderData] = useState<Order | null>(null);
  const [processing, setProcessing] = useState(false);
  const [isRazorpayLoaded, setIsRazorpayLoaded] = useState(false);

  useEffect(() => {
    const scriptId = 'razorpay-sdk';
    if (typeof window.Razorpay !== 'function') {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        setIsRazorpayLoaded(true);
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay SDK');
        addToast('error', 'Failed to load payment gateway. Please try again later.');
      };
      document.head.appendChild(script);

      return () => {
        const existingScript = document.getElementById(scriptId);
        if (existingScript) {
          document.head.removeChild(existingScript);
        }
      };
    } else {
      setIsRazorpayLoaded(true); // SDK already loaded
    }
  }, [addToast]);

  useEffect(() => {
    const storedOrder = localStorage.getItem('capturex_order');
    if (!storedOrder) {
      navigate('/cart');
      return;
    }
    
    setOrderData(JSON.parse(storedOrder));
  }, [navigate]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const calculateFinalTotal = () => {
    if (!orderData) return 0;
    const shipping = orderData.total > 100 ? 0 : 15.99;
    const tax = orderData.total * 0.08;
    return orderData.total + shipping + tax;
  };

  const handlePayment = async () => {
    setProcessing(true);

    if (orderData.paymentMethod === 'cod') {
      // Handle Cash on Delivery
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
      const completedOrder = {
        ...orderData,
        status: 'confirmed',
        createdAt: new Date().toISOString(),
        finalTotal: calculateFinalTotal(),
      };
      localStorage.setItem('capturex_completed_order', JSON.stringify(completedOrder));
      localStorage.removeItem('capturex_order');
      clearCart();
      addToast('success', 'Payment successful! Your order has been confirmed.');
      navigate('/order-confirmation');
      setProcessing(false); 
      return;
    }
    try {
      if (!orderData || !orderData.customerDetails) {
        console.error('Order data or customer details are missing.');
        addToast('error', 'Payment failed due to missing order details. Please try again.');
        setProcessing(false);
        return;
      }

      const razorpayKeyId = (import.meta as any).env.VITE_RAZORPAY_KEY_ID || "rzp_test_RLI4n4XubKXCLx";
      const finalAmount = calculateFinalTotal();

      // Create server-side order to get an order id (recommended)
      let serverOrder = null;
      try {
        const createRes = await fetch('http://localhost:3001/api/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: finalAmount })
        });
        if (createRes.ok) {
          serverOrder = await createRes.json();
        } else {
          console.error('Failed to create server order for payment', await createRes.text());
        }
      } catch (e) {
        console.error('Error creating server order:', e);
      }

      const amountInPaise = Math.round(finalAmount * 100);

      const options: any = {
        key: razorpayKeyId,
        amount: amountInPaise, // Amount in paise
        currency: "INR",
        name: "CaptureX", // Using the application name
        description: "Payment for your order",
        image: "/path/to/your/logo.png", // TODO: Replace with your actual logo path
        handler: async function (res: any) {
          // Payment successful
          const completedOrder = {
            ...orderData,
            status: 'confirmed',
            paymentId: res.razorpay_payment_id,
            orderId: res.razorpay_order_id,
            signature: res.razorpay_signature,
            createdAt: new Date().toISOString(),
            finalTotal: finalAmount,
          };

          // Verify signature server-side before marking order complete
          try {
            const verifyRes = await fetch('http://localhost:3001/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: res.razorpay_order_id,
                razorpay_payment_id: res.razorpay_payment_id,
                razorpay_signature: res.razorpay_signature,
                orderData: completedOrder
              })
            });

            const verifyJson = await verifyRes.json();
            if (verifyRes.ok && verifyJson.verified) {
              localStorage.setItem('capturex_completed_order', JSON.stringify(completedOrder));
              localStorage.removeItem('capturex_order');
              clearCart();
              addToast('success', 'Payment successful! Your order has been confirmed.');
              navigate('/order-confirmation');
            } else {
              console.error('Payment verification failed', verifyJson);
              addToast('error', 'Payment succeeded but verification failed. Contact support.');
            }
          } catch (e) {
            console.error('Verification request failed', e);
            addToast('error', 'Payment succeeded but verification failed. Contact support.');
          }
        },
        prefill: {
          name: orderData.customerDetails.name,
          // email: orderData.customerDetails.email, // Uncomment if email is available in orderData.customerDetails
          contact: orderData.customerDetails.phone,
        },
        notes: {
          address: `${orderData.customerDetails.address}, ${orderData.customerDetails.city}`,
        },
        theme: {
          color: "#3399cc", // Using the theme color from paymentapp example
        },
      };

      // If server returned an order, pass it to the checkout options (recommended)
      if (serverOrder && serverOrder.id) {
        options.order_id = serverOrder.id;
      }

      // Check if Razorpay SDK is loaded before attempting to instantiate
      if (!isRazorpayLoaded) {
        console.error('Razorpay SDK is not loaded yet.');
        addToast('error', 'Payment gateway is still loading. Please wait a moment and try again.');
        setProcessing(false);
        return;
      }

      const paymentObject = new (window as any).Razorpay(options);
      
      // Log options for debugging
      console.log('Razorpay options:', options);

      paymentObject.open();

    } catch (error) {
      console.error('Payment processing error:', error);
      addToast('error', 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  const handleCancel = () => {
    navigate('/checkout');
  };

  const getPaymentMethodIcon = () => {
    if (!orderData) return null;
    
    switch (orderData.paymentMethod) {
      case 'cod':
        return <Truck className="w-6 h-6 text-green-600" />;
      case 'upi':
        return <Shield className="w-6 h-6 text-blue-600" />;
      case 'card':
        return <CreditCard className="w-6 h-6 text-purple-600" />;
      default:
        return null;
    }
  };

  const getPaymentMethodName = () => {
    if (!orderData) return '';
    
    switch (orderData.paymentMethod) {
      case 'cod':
        return 'Cash on Delivery';
      case 'upi':
        return 'UPI Payment';
      case 'card':
        return 'Credit/Debit Card';
      default:
        return '';
    }
  };

  if (!orderData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={handleCancel}
          className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Checkout</span>
        </button>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Complete Your Payment
          </h1>

          {/* Order Summary */}
          <div className="border-b pb-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal ({orderData.items.length} items)</span>
                <span>{formatPrice(orderData.total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{orderData.total > 100 ? 'Free' : formatPrice(15.99)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatPrice(orderData.total * 0.08)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span className="text-blue-600">{formatPrice(calculateFinalTotal())}</span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-3 mb-4">
              {getPaymentMethodIcon()}
              <h2 className="text-xl font-semibold">{getPaymentMethodName()}</h2>
            </div>
            
            {orderData.paymentMethod === 'cod' && (
              <p className="text-gray-600">
                You will pay {formatPrice(calculateFinalTotal())} when your order is delivered.
              </p>
            )}
            
            {orderData.paymentMethod === 'upi' && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-gray-700 mb-2">
                  You will be redirected to your UPI app to complete the payment.
                </p>
                <p className="text-sm text-gray-600">
                  Payment amount: {formatPrice(calculateFinalTotal())}
                </p>
              </div>
            )}
            
            {orderData.paymentMethod === 'card' && (
              <div className="bg-purple-50 p-4 rounded-lg">
                <p className="text-gray-700 mb-2">
                  Your card will be charged {formatPrice(calculateFinalTotal())}.
                </p>
                <p className="text-sm text-gray-600">
                  This is a demo payment - no actual charges will be made.
                </p>
              </div>
            )}
          </div>

          {/* Customer Details */}
          <div className="bg-gray-50 p-4 rounded-lg mb-8">
            <h3 className="font-semibold mb-2">Delivery Address</h3>
            <p className="text-gray-700">
              {orderData.customerDetails.name}<br />
              {orderData.customerDetails.address}<br />
              {orderData.customerDetails.city} - {orderData.customerDetails.pincode}<br />
              {orderData.customerDetails.phone}
            </p>
          </div>

          {/* Payment Buttons */}
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <button
              onClick={handlePayment}
              disabled={processing}
              className="flex-1 bg-blue-600 text-white py-4 rounded-lg text-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {processing ? 'Processing...' : 
                orderData.paymentMethod === 'cod' ? 'Confirm Order' : 'Pay Now'
              }
            </button>
            <button
              onClick={handleCancel}
              disabled={processing}
              className="flex-1 border-2 border-gray-300 text-gray-700 py-4 rounded-lg text-lg font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Cancel
            </button>
          </div>

          <p className="text-center text-sm text-gray-500 mt-4">
            This is a demo store. No actual payments will be processed.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Payment;
