import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { bannerService } from '../../services/bannerService';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import { Edit, Trash2, Plus, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { imageUploadService } from '../../services/imageUploadService';

const BannerManagement = () => {
  const { showToast } = useToast();
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    linkUrl: '',
    position: 'HOME_HERO',
    displayOrder: 0,
    isActive: true,
    validFrom: '',
    validUntil: '',
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      const data = await bannerService.getAllBanners();
      setBanners(data);
    } catch (error) {
      showToast('Failed to load banners: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setUploading(true);
      const url = await imageUploadService.uploadImage(file);
      setFormData({ ...formData, imageUrl: url });
    } catch (error) {
      showToast('Failed to upload image: ' + error.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        displayOrder: parseInt(formData.displayOrder),
        validFrom: formData.validFrom ? new Date(formData.validFrom).toISOString() : null,
        validUntil: formData.validUntil ? new Date(formData.validUntil).toISOString() : null,
      };
      if (editingBanner) {
        await adminService.updateBanner(editingBanner.bannerId, payload);
      } else {
        await adminService.createBanner(payload);
      }
      setShowForm(false);
      setEditingBanner(null);
      resetForm();
      fetchBanners();
    } catch (error) {
      showToast('Error: ' + (error.response?.data || error.message), 'error');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      imageUrl: '',
      linkUrl: '',
      position: 'HOME_HERO',
      displayOrder: 0,
      isActive: true,
      validFrom: '',
      validUntil: '',
    });
  };

  const handleEdit = (banner) => {
    setEditingBanner(banner);
    setFormData({
      title: banner.title || '',
      description: banner.description || '',
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl || '',
      position: banner.position,
      displayOrder: banner.displayOrder || 0,
      isActive: banner.isActive,
      validFrom: banner.validFrom ? new Date(banner.validFrom).toISOString().slice(0, 16) : '',
      validUntil: banner.validUntil ? new Date(banner.validUntil).toISOString().slice(0, 16) : '',
    });
    setShowForm(true);
  };

  const handleDelete = async (bannerId) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      await adminService.deleteBanner(bannerId);
      fetchBanners();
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
          <h2 className="text-2xl font-black text-text-primary font-display">Banners</h2>
          <p className="text-text-secondary">Manage homepage and promotional banners</p>
        </div>
        <Button onClick={() => { setShowForm(!showForm); setEditingBanner(null); resetForm(); }} className="shadow-glow" icon={showForm ? X : Plus}>
          {showForm ? 'Cancel' : 'Add Banner'}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onSubmit={handleSubmit} className="mb-8 p-8 bg-white border border-gray-100 shadow-soft rounded-2xl overflow-hidden">
            <h3 className="text-xl font-bold mb-8 text-text-primary border-b border-gray-100 pb-4">{editingBanner ? 'Edit Banner' : 'New Banner'}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className={labelClass}>Image URL *</label>
                <div className="flex gap-2">
                  <input type="text" required value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className={inputClass} placeholder="https://..." />
                  <label className="px-4 py-3 bg-primary-royal text-white rounded-lg cursor-pointer hover:bg-primary-dark transition-colors text-sm font-bold">
                    {uploading ? 'Uploading...' : <><ImageIcon size={16} className="inline mr-2" />Upload</>}
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
                  </label>
                </div>
                {formData.imageUrl && <img src={formData.imageUrl} alt="Preview" className="mt-2 w-full h-48 object-cover rounded-lg" />}
              </div>
              <div>
                <label className={labelClass}>Title</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Position *</label>
                <select required value={formData.position} onChange={(e) => setFormData({ ...formData, position: e.target.value })} className={inputClass}>
                  <option value="HOME_HERO">Home Hero</option>
                  <option value="HOME_SLIDER">Home Slider</option>
                  <option value="CATEGORY_TOP">Category Top</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Link URL</label>
                <input type="url" value={formData.linkUrl} onChange={(e) => setFormData({ ...formData, linkUrl: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Display Order</label>
                <input type="number" value={formData.displayOrder} onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className={inputClass} rows="3" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 mt-6">
              <button type="button" onClick={() => { setShowForm(false); setEditingBanner(null); resetForm(); }} className="px-6 py-3 rounded-lg font-bold text-text-secondary hover:bg-gray-100 transition-colors">Cancel</button>
              <Button type="submit" variant="primary" className="shadow-lg">{editingBanner ? 'Save Changes' : 'Create Banner'}</Button>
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
                <th className="px-6 py-4 font-bold">Banner</th>
                <th className="px-6 py-4 font-bold">Position</th>
                <th className="px-6 py-4 font-bold">Order</th>
                <th className="px-6 py-4 font-bold">Status</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {banners.map((banner) => (
                <tr key={banner.bannerId} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={banner.imageUrl} alt={banner.title} className="w-16 h-16 object-cover rounded" />
                      <div>
                        <div className="font-bold text-text-primary">{banner.title || 'Untitled'}</div>
                        <div className="text-xs text-text-muted">{banner.linkUrl || 'No link'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{banner.position}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{banner.displayOrder}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${banner.isActive ? 'bg-green-50 text-green-700 border-green-100' : 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                      {banner.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(banner)} className="p-2 text-primary-royal hover:bg-primary-light/10 rounded-lg transition-colors"><Edit size={18} /></button>
                      <button onClick={() => handleDelete(banner.bannerId)} className="p-2 text-accent-red hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {banners.length === 0 && <div className="py-20 text-center flex flex-col items-center"><div className="bg-gray-100 rounded-full p-4 mb-4 text-gray-400"><ImageIcon size={32} /></div><p className="text-text-muted">No banners found. Create one to get started.</p></div>}
        </div>
      )}
    </div>
  );
};

export default BannerManagement;

