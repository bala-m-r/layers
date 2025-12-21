import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import { CreditCard, ShoppingBag, DollarSign } from 'lucide-react';
import { cn } from '../../utils/cn';

const PaymentManagement = () => {
  const { showToast } = useToast();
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
      showToast('Failed to load payments: ' + error.message, 'error');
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
      showToast('Failed to load orders: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'SUCCESS':
      case 'CONFIRMED':
      case 'DELIVERED':
        return 'bg-green-50 text-green-700 border-green-100';
      case 'PENDING':
      case 'PROCESSING':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'FAILED':
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 border-red-100';
      case 'SHIPPED':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      default:
        return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const calculateTotalRevenue = () => {
    return payments
      .filter(p => p.status === 'SUCCESS')
      .reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  };

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl font-black text-text-primary font-display">
            {activeView === 'payments' ? 'Payments' : 'Orders'}
          </h2>
          <p className="text-text-secondary">Track financial transactions and order status</p>
        </div>
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveView('payments')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
              activeView === 'payments'
                ? "bg-white text-primary-royal shadow-sm"
                : "text-text-secondary hover:bg-gray-200"
            )}
          >
            <CreditCard size={16} /> Payments
          </button>
          <button
            onClick={() => setActiveView('orders')}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2",
              activeView === 'orders'
                ? "bg-white text-primary-royal shadow-sm"
                : "text-text-secondary hover:bg-gray-200"
            )}
          >
            <ShoppingBag size={16} /> Orders
          </button>
        </div>
      </div>

      {activeView === 'payments' && (
        <div className="animate-fade-in">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white p-8 rounded-3xl shadow-lg mb-8 relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg font-medium opacity-90 mb-2 flex items-center gap-2">
                <DollarSign size={20} /> Total Revenue
              </h3>
              <p className="text-4xl font-black tracking-tight">₹{calculateTotalRevenue().toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-10 translate-y-10">
              <DollarSign size={200} />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100 text-text-secondary text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-bold">Payment ID</th>
                    <th className="px-6 py-4 font-bold">Order Ref</th>
                    <th className="px-6 py-4 font-bold">Gateway Ref</th>
                    <th className="px-6 py-4 font-bold">Amount</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {payments.map((payment) => (
                    <tr key={payment.paymentId} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 font-mono text-xs text-text-secondary">{payment.paymentId}</td>
                      <td className="px-6 py-4 text-sm font-bold text-primary-royal">#{payment.order?.orderId || '-'}</td>
                      <td className="px-6 py-4 text-xs font-mono text-text-muted">
                        {payment.razorpayPaymentId || '-'}
                      </td>
                      <td className="px-6 py-4 font-bold text-text-primary">
                        ₹{(payment.amount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn("px-2.5 py-1 rounded-full text-xs font-bold border", getStatusColor(payment.status))}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {payments.length === 0 && (
                <div className="py-20 text-center text-text-muted">No payments found</div>
              )}
            </div>
          )}
        </div>
      )}

      {activeView === 'orders' && (
        <div className="animate-fade-in">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100 text-text-secondary text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-bold">Order ID</th>
                    <th className="px-6 py-4 font-bold">Customer</th>
                    <th className="px-6 py-4 font-bold">Items</th>
                    <th className="px-6 py-4 font-bold">Total</th>
                    <th className="px-6 py-4 font-bold">Status</th>
                    <th className="px-6 py-4 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {orders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 font-bold text-text-primary">#{order.orderId}</td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-bold text-sm text-text-primary">{order.customer?.name || order.customer?.email || 'Unknown'}</div>
                          <div className="text-xs text-text-muted">{order.customer?.email || ''}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {order.items?.length || 0} item(s)
                      </td>
                      <td className="px-6 py-4 font-bold text-text-primary">
                        ₹{(order.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={order.orderStatus}
                          onChange={async (e) => {
                            try {
                              await adminService.updateOrderStatus(order.orderId, e.target.value);
                              fetchOrders();
                            } catch (error) {
                              showToast('Failed to update order status: ' + error.message, 'error');
                            }
                          }}
                          className={cn("px-2.5 py-1 rounded-full text-xs font-bold border", getStatusColor(order.orderStatus))}
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && (
                <div className="py-20 text-center text-text-muted">No orders found</div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PaymentManagement;

