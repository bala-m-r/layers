import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { couponService } from '../../services/couponService';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import { Edit, Trash2, Plus, X, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CouponManagement = () => {
  const { showToast } = useToast();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    minPurchaseAmount: '',
    maxDiscountAmount: '',
    usageLimit: '',
    validFrom: '',
    validUntil: '',
    isActive: true,
  });

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const data = await couponService.getAllCoupons();
      setCoupons(data);
    } catch (error) {
      showToast('Failed to load coupons: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        discountValue: parseFloat(formData.discountValue),
        minPurchaseAmount: formData.minPurchaseAmount ? parseFloat(formData.minPurchaseAmount) : null,
        maxDiscountAmount: formData.maxDiscountAmount ? parseFloat(formData.maxDiscountAmount) : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        validFrom: new Date(formData.validFrom).toISOString(),
        validUntil: new Date(formData.validUntil).toISOString(),
      };

      if (editingCoupon) {
        await adminService.updateCoupon(editingCoupon.couponId, payload);
      } else {
        await adminService.createCoupon(payload);
      }
      setShowForm(false);
      setEditingCoupon(null);
      resetForm();
      fetchCoupons();
    } catch (error) {
      showToast('Error: ' + (error.response?.data || error.message), 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      description: '',
      discountType: 'PERCENTAGE',
      discountValue: '',
      minPurchaseAmount: '',
      maxDiscountAmount: '',
      usageLimit: '',
      validFrom: '',
      validUntil: '',
      isActive: true,
    });
  };

  const handleEdit = (coupon) => {
    setEditingCoupon(coupon);
    setFormData({
      code: coupon.code,
      description: coupon.description || '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue.toString(),
      minPurchaseAmount: coupon.minPurchaseAmount?.toString() || '',
      maxDiscountAmount: coupon.maxDiscountAmount?.toString() || '',
      usageLimit: coupon.usageLimit?.toString() || '',
      validFrom: coupon.validFrom ? new Date(coupon.validFrom).toISOString().slice(0, 16) : '',
      validUntil: coupon.validUntil ? new Date(coupon.validUntil).toISOString().slice(0, 16) : '',
      isActive: coupon.isActive,
    });
    setShowForm(true);
  };

  const handleDelete = async (couponId) => {
    if (!window.confirm('Are you sure you want to delete this coupon?')) return;
    try {
      await adminService.deleteCoupon(couponId);
      fetchCoupons();
    } catch (error) {
      showToast('Error: ' + (error.response?.data || error.message), 'error');
    }
  };

  const inputClass = "w-full bg-background-subtle border border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary-royal/20 focus:border-primary-royal transition-all text-sm";
  const labelClass = "block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2";

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-black text-text-primary font-display">Coupons</h2>
          <p className="text-text-secondary">Manage discount codes and promotions</p>
        </div>
        <Button onClick={() => { setShowForm(!showForm); setEditingCoupon(null); resetForm(); }} className="shadow-glow" icon={showForm ? X : Plus}>
          {showForm ? 'Cancel' : 'Add Coupon'}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleSubmit} className="mb-8 p-8 bg-white border border-gray-100 shadow-soft rounded-2xl overflow-hidden">
            <h3 className="text-xl font-bold mb-8 text-text-primary border-b border-gray-100 pb-4">
              {editingCoupon ? 'Edit Coupon' : 'New Coupon'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClass}>Code *</label>
                <input type="text" required value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })} className={inputClass} placeholder="SAVE20" />
              </div>
              <div>
                <label className={labelClass}>Discount Type *</label>
                <select required value={formData.discountType} onChange={(e) => setFormData({ ...formData, discountType: e.target.value })} className={inputClass}>
                  <option value="PERCENTAGE">Percentage</option>
                  <option value="FIXED">Fixed Amount</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Discount Value *</label>
                <input type="number" required step="0.01" min="0" value={formData.discountValue} onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Min Purchase Amount</label>
                <input type="number" step="0.01" min="0" value={formData.minPurchaseAmount} onChange={(e) => setFormData({ ...formData, minPurchaseAmount: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Max Discount (for %)</label>
                <input type="number" step="0.01" min="0" value={formData.maxDiscountAmount} onChange={(e) => setFormData({ ...formData, maxDiscountAmount: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Usage Limit</label>
                <input type="number" min="1" value={formData.usageLimit} onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Valid From *</label>
                <input type="datetime-local" required value={formData.validFrom} onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Valid Until *</label>
                <input type="datetime-local" required value={formData.validUntil} onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className={inputClass} rows="3" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 mt-6">
              <button type="button" onClick={() => { setShowForm(false); setEditingCoupon(null); resetForm(); }} className="px-6 py-3 rounded-lg font-bold text-text-secondary hover:bg-gray-100 transition-colors">Cancel</button>
              <Button type="submit" variant="primary" className="shadow-lg">{editingCoupon ? 'Save Changes' : 'Create Coupon'}</Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div></div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-text-secondary text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-bold">Code</th>
                <th className="px-6 py-4 font-bold">Type</th>
                <th className="px-6 py-4 font-bold">Value</th>
                <th className="px-6 py-4 font-bold">Used</th>
                <th className="px-6 py-4 font-bold">Valid Until</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {coupons.map((coupon) => (
                <tr key={coupon.couponId} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-4 font-bold text-text-primary">{coupon.code}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{coupon.discountType}</td>
                  <td className="px-6 py-4 font-bold text-text-primary">{coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{coupon.usedCount || 0} / {coupon.usageLimit || '∞'}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{new Date(coupon.validUntil).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(coupon)} className="p-2 text-primary-royal hover:bg-primary-light/10 rounded-lg transition-colors"><Edit size={18} /></button>
                      <button onClick={() => handleDelete(coupon.couponId)} className="p-2 text-accent-red hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {coupons.length === 0 && <div className="py-20 text-center flex flex-col items-center"><div className="bg-gray-100 rounded-full p-4 mb-4 text-gray-400"><Tag size={32} /></div><p className="text-text-muted">No coupons found. Create one to get started.</p></div>}
        </div>
      )}
    </div>
  );
};

export default CouponManagement;

