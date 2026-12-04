/**
 * Maps table seating capacity to the exact booking deposit amount in INR.
 * - 2-Seater Table: ₹100
 * - 4-Seater Table: ₹200
 * - 6-Seater Table: ₹500
 */
export const getTableBookingAmount = (capacity) => {
  const numericCapacity = Number(capacity);
  if (numericCapacity <= 2) return 100;
  if (numericCapacity <= 4) return 200;
  return 500;
};

/**
 * Dynamically loads the official Razorpay Standard Checkout script.
 */
export const loadRazorpayCheckout = () => {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(window.Razorpay);
  }

  return new Promise((resolve, reject) => {
    const src = 'https://checkout.razorpay.com/v1/checkout.js';
    const existingScript = document.querySelector(`script[src="${src}"]`);

    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.Razorpay) resolve(window.Razorpay);
        else reject(new Error('Razorpay Checkout SDK failed to initialize.'));
      });
      existingScript.addEventListener('error', () => {
        reject(new Error('Failed to load Razorpay Checkout SDK.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => {
      if (window.Razorpay) {
        resolve(window.Razorpay);
      } else {
        reject(new Error('Razorpay SDK loaded, but Checkout object is unavailable.'));
      }
    };
    script.onerror = () => {
      reject(new Error('Unable to load Razorpay Checkout. Please check your network or disable ad-blockers.'));
    };
    document.body.appendChild(script);
  });
};
