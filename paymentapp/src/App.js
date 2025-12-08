import './App.css';
import React, { useState, useEffect } from 'react';

function App() {
  const [productData, setProductData] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const productDataParam = queryParams.get('productData');
    const totalAmountParam = queryParams.get('totalAmount');

    if (productDataParam && totalAmountParam !== null) {
      try {
        const parsedProductData = JSON.parse(productDataParam);
        setProductData(parsedProductData);
        setTotalAmount(parseFloat(totalAmountParam));
      } catch (error) {
        console.error("Failed to parse product data:", error);
        alert("Error loading payment details. Please try again.");
        // Redirect back to checkout if parsing fails
        window.location.href = '/checkout'; 
      }
    } else {
      console.error("Missing product data or total amount in URL parameters.");
      alert("Payment failed: Missing order details. Please return to checkout.");
      // Redirect back to checkout if parameters are missing
      window.location.href = '/checkout'; 
    }
  }, []); // Empty dependency array means this runs once on mount

  const handlePayment = async () => {
    setProcessing(true);

    // Ensure Razorpay SDK is loaded
    if (typeof window.Razorpay !== 'function') {
      console.error('Razorpay SDK is not loaded or not a function.');
      alert('Payment gateway is not available. Please ensure the Razorpay script is correctly added to your public/index.html file.');
      setProcessing(false);
      return;
    }

    const options = {
      key: "rzp_test_RLI4n4XubKXCLx",
      // key_secret should NOT be in frontend code. It's removed here.
      amount: totalAmount * 100, // Amount in paise
      currency: "INR",
      name: "CaptureX Payment", // Using a more specific name for the payment app
      description: "Payment for your order",
      // image: "/path/to/your/logo.png", // Add logo if available in paymentapp's public folder
      handler: async function (res) {
        // Payment successful
        console.log("Payment successful:", res);

        const completedOrder = {
          items: productData,
          finalTotal: totalAmount,
          status: 'confirmed',
          paymentId: res.razorpay_payment_id,
          orderId: res.razorpay_order_id,
          signature: res.razorpay_signature,
          createdAt: new Date().toISOString(),
        };

        try {
          // Attempt to save to localStorage. This might only affect the paymentapp's localStorage
          // if it's on a different origin than the main app.
          localStorage.setItem('capturex_completed_order', JSON.stringify(completedOrder));
          // Note: localStorage.removeItem('capturex_order') and clearCart() would need to be handled
          // by the main application after redirection, or via postMessage if using a popup.

          // Redirect back to the main app's order confirmation page.
          // This URL assumes the main app is running on http://localhost:5173.
          // Adjust this URL if the main app runs on a different port or path.
          window.location.href = 'http://localhost:5173/order-confirmation'; 

        } catch (storageError) {
          console.error("Error saving to localStorage or redirecting:", storageError);
          alert("Payment successful, but could not finalize order details. Please check your order history on the main site.");
          // Fallback redirect if localStorage fails or other issues occur
          window.location.href = 'http://localhost:5173/order-confirmation';
        }
      },
      prefill: {
        name: "Customer Name", // Placeholder: Ideally passed from main app
        email: "customer@example.com", // Placeholder: Ideally passed from main app
        contact: "1234567890", // Placeholder: Ideally passed from main app
      },
      notes: {
        // address: "Customer Address", // Placeholder: Ideally passed from main app
        // productDetails: JSON.stringify(productData) // Can also pass product details here
      },
      theme: {
        color: "#3399cc",
      },
    };

    var pay = new window.Razorpay(options);
    pay.open();
    setProcessing(false); // Reset processing state after opening payment modal
  };

  // Initial render: If no amount is set from URL, show a loading or error state
  if (totalAmount === 0 && productData.length === 0) {
    return (
      <div className="App">
        <h2>Loading payment details...</h2>
        <p>If this message persists, please ensure you are redirected correctly from the checkout page.</p>
      </div>
    );
  }

  return (
    <div className="App">
      <h2>Complete Your Payment</h2>
      <br />
      <div>
        <h3>Order Summary</h3>
        <p>Total Amount: ${totalAmount.toFixed(2)}</p>
        {productData.length > 0 && (
          <div>
            <h4>Items:</h4>
            <ul>
              {productData.map((item, index) => (
                <li key={index}>{item.name} - Quantity: {item.quantity} @ ${item.price} each</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <br />
      <button onClick={handlePayment} disabled={processing}>
        {processing ? 'Processing...' : 'Proceed to Payment'}
      </button>
    </div>
  );
}

export default App;
