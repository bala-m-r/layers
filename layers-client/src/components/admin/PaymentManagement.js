import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import Button from '../Button';

const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeView, setActiveView] = useState('payments');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeView === 'payments') {
      fetchPayments();
    } else {
      fetchOrders();
    }
  }, [activeView]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllPayments();
      setPayments(data);
    } catch (error) {
      alert('Failed to load payments: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAllOrders();
      setOrders(data);
    } catch (error) {
      alert('Failed to load orders: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'SUCCESS':
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateTotalRevenue = () => {
    return payments
      .filter(p => p.status === 'SUCCESS')
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Payment & Order Management</h2>
        <div className="flex gap-2">
          <Button
            onClick={() => setActiveView('payments')}
            variant={activeView === 'payments' ? 'primary' : 'outline'}
          >
            Payments
          </Button>
          <Button
            onClick={() => setActiveView('orders')}
            variant={activeView === 'orders' ? 'primary' : 'outline'}
          >
            Orders
          </Button>
        </div>
      </div>

      {activeView === 'payments' && (
        <div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-lg mb-6">
            <h3 className="text-lg font-semibold mb-2">Total Revenue</h3>
            <p className="text-3xl font-bold">₹{calculateTotalRevenue().toFixed(2)}</p>
          </div>

          {loading ? (
            <div className="text-center py-12">Loading payments...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-primary-powder">
                    <th className="border px-4 py-3 text-left">Payment ID</th>
                    <th className="border px-4 py-3 text-left">Order ID</th>
                    <th className="border px-4 py-3 text-left">Razorpay ID</th>
                    <th className="border px-4 py-3 text-left">Amount</th>
                    <th className="border px-4 py-3 text-left">Status</th>
                    <th className="border px-4 py-3 text-left">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.paymentId} className="hover:bg-gray-50">
                      <td className="border px-4 py-3">{payment.paymentId}</td>
                      <td className="border px-4 py-3">{payment.order?.orderId || '-'}</td>
                      <td className="border px-4 py-3 text-sm text-gray-600">
                        {payment.razorpayPaymentId || '-'}
                      </td>
                      <td className="border px-4 py-3 font-semibold">
                        ₹{(payment.amount || 0).toFixed(2)}
                      </td>
                      <td className="border px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="border px-4 py-3 text-sm text-gray-600">
                        {payment.createdAt ? new Date(payment.createdAt).toLocaleString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {payments.length === 0 && (
                <div className="text-center py-12 text-gray-500">No payments found</div>
              )}
            </div>
          )}
        </div>
      )}

      {activeView === 'orders' && (
        <div>
          {loading ? (
            <div className="text-center py-12">Loading orders...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-primary-powder">
                    <th className="border px-4 py-3 text-left">Order ID</th>
                    <th className="border px-4 py-3 text-left">Customer</th>
                    <th className="border px-4 py-3 text-left">Items</th>
                    <th className="border px-4 py-3 text-left">Total Amount</th>
                    <th className="border px-4 py-3 text-left">Status</th>
                    <th className="border px-4 py-3 text-left">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-gray-50">
                      <td className="border px-4 py-3 font-semibold">#{order.orderId}</td>
                      <td className="border px-4 py-3">
                        <div>
                          <div className="font-semibold">{order.customer?.name || order.customer?.email || '-'}</div>
                          <div className="text-sm text-gray-600">{order.customer?.email || ''}</div>
                        </div>
                      </td>
                      <td className="border px-4 py-3">
                        {order.items?.length || 0} item(s)
                      </td>
                      <td className="border px-4 py-3 font-semibold">
                        ₹{(order.totalAmount || 0).toFixed(2)}
                      </td>
                      <td className="border px-4 py-3">
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(order.orderStatus)}`}>
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="border px-4 py-3 text-sm text-gray-600">
                        {order.createdAt ? new Date(order.createdAt).toLocaleString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && (
                <div className="text-center py-12 text-gray-500">No orders found</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PaymentManagement;

