// Frontend API service to communicate with backend
const API_BASE_URL = 'http://localhost:3001/api';

// Generic API request function
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API request failed for ${endpoint}:`, error);
    throw error;
  }
}

// User API functions
export const userAPI = {
  async getAllUsers() {
    return apiRequest('/users');
  },

  async getUserById(id: string) {
    return apiRequest(`/users/${id}`);
  },

  async createUser(userData: { username: string; userid: string; password: string }) {
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async updateUser(id: string, userData: Partial<{ username: string; password: string }>) {
    return apiRequest(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  },

  async deleteUser(id: string) {
    return apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  async login(credentials: { username: string; password: string }) {
    return apiRequest('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },
};

// Product API functions
export const productAPI = {
  async getAllProducts() {
    return apiRequest('/products');
  },

  async getProductById(id: string) {
    return apiRequest(`/products/${id}`);
  },

  async createProduct(productData: { productname: string; price: number }) {
    return apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  },

  async updateProduct(id: string, productData: Partial<{ productname: string; price: number }>) {
    return apiRequest(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  },

  async deleteProduct(id: string) {
    return apiRequest(`/products/${id}`, {
      method: 'DELETE',
    });
  },

  async getProductsByPriceRange(min: number, max: number) {
    return apiRequest(`/products/search/price-range?min=${min}&max=${max}`);
  },
};

// Payment API functions
export const paymentAPI = {
  async getAllPayments() {
    return apiRequest('/payments');
  },

  async getPaymentById(id: string) {
    return apiRequest(`/payments/${id}`);
  },

  async createPayment(paymentData: {
    paymentId: string;
    paymentType: string;
    currency: string;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    amount?: number;
    userId?: string;
  }) {
    return apiRequest('/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  },

  async updatePayment(id: string, paymentData: Partial<{
    paymentType: string;
    currency: string;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    amount: number;
    userId: string;
  }>) {
    return apiRequest(`/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(paymentData),
    });
  },

  async updatePaymentStatus(id: string, status: 'pending' | 'completed' | 'failed' | 'cancelled') {
    return apiRequest(`/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async deletePayment(id: string) {
    return apiRequest(`/payments/${id}`, {
      method: 'DELETE',
    });
  },

  async getPaymentsByStatus(status: 'pending' | 'completed' | 'failed' | 'cancelled') {
    return apiRequest(`/payments/status/${status}`);
  },

  async getPaymentsByUserId(userId: string) {
    return apiRequest(`/payments/user/${userId}`);
  },
};

// Health check function
export async function checkAPIHealth() {
  try {
    return await apiRequest('/health');
  } catch (error) {
    console.error('API health check failed:', error);
    throw error;
  }
}

// Export all APIs
export default {
  user: userAPI,
  product: productAPI,
  payment: paymentAPI,
  health: checkAPIHealth,
};