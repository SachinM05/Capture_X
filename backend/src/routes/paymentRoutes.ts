import express from 'express';
import { PaymentService } from '../services/paymentService';

const router = express.Router();
const paymentService = new PaymentService();

// GET /api/payments - Get all payments
router.get('/', async (req, res) => {
  try {
    const payments = await paymentService.getAllPayments();
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ message: 'Failed to fetch payments' });
  }
});

// GET /api/payments/:id - Get payment by ID
router.get('/:id', async (req, res) => {
  try {
    const payment = await paymentService.getPaymentById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json(payment);
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ message: 'Failed to fetch payment' });
  }
});

// POST /api/payments - Create new payment
router.post('/', async (req, res) => {
  try {
    const { paymentId, paymentType, currency, status, amount, userId } = req.body;

    if (!paymentId || !paymentType || !currency || !status) {
      return res.status(400).json({ 
        message: 'Payment ID, payment type, currency, and status are required' 
      });
    }

    // Validate status
    const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Status must be one of: pending, completed, failed, cancelled' 
      });
    }

    // Check if payment ID already exists
    const existingPayment = await paymentService.getPaymentByPaymentId(paymentId);
    if (existingPayment) {
      return res.status(400).json({ message: 'Payment ID already exists' });
    }

    const newPayment = await paymentService.createPayment({
      paymentId,
      paymentType,
      currency,
      status,
      amount,
      userId
    });

    res.status(201).json(newPayment);
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ message: 'Failed to create payment' });
  }
});

// PUT /api/payments/:id - Update payment
router.put('/:id', async (req, res) => {
  try {
    const { paymentType, currency, status, amount, userId } = req.body;
    const updateData: any = {};

    if (paymentType) updateData.paymentType = paymentType;
    if (currency) updateData.currency = currency;
    if (amount !== undefined) updateData.amount = amount;
    if (userId) updateData.userId = userId;
    
    if (status) {
      const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ 
          message: 'Status must be one of: pending, completed, failed, cancelled' 
        });
      }
      updateData.status = status;
    }

    const updatedPayment = await paymentService.updatePayment(req.params.id, updateData);
    if (!updatedPayment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json(updatedPayment);
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ message: 'Failed to update payment' });
  }
});

// PATCH /api/payments/:id/status - Update payment status only
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Status must be one of: pending, completed, failed, cancelled' 
      });
    }

    const updatedPayment = await paymentService.updatePaymentStatus(req.params.id, status);
    if (!updatedPayment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json(updatedPayment);
  } catch (error) {
    console.error('Error updating payment status:', error);
    res.status(500).json({ message: 'Failed to update payment status' });
  }
});

// DELETE /api/payments/:id - Delete payment
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await paymentService.deletePayment(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Payment not found' });
    }
    res.json({ message: 'Payment deleted successfully' });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ message: 'Failed to delete payment' });
  }
});

// GET /api/payments/status/:status - Get payments by status
router.get('/status/:status', async (req, res) => {
  try {
    const { status } = req.params;
    const validStatuses = ['pending', 'completed', 'failed', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Status must be one of: pending, completed, failed, cancelled' 
      });
    }

    const payments = await paymentService.getPaymentsByStatus(status as any);
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments by status:', error);
    res.status(500).json({ message: 'Failed to fetch payments' });
  }
});

// GET /api/payments/user/:userId - Get payments by user ID
router.get('/user/:userId', async (req, res) => {
  try {
    const payments = await paymentService.getPaymentsByUserId(req.params.userId);
    res.json(payments);
  } catch (error) {
    console.error('Error fetching payments by user ID:', error);
    res.status(500).json({ message: 'Failed to fetch payments' });
  }
});

export default router;