import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import { useToast } from '../../contexts/ToastContext';
import Button from '../Button';
import { Edit, Trash2, Plus, X, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CategoryManagement = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentId: null,
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const data = await productService.getCategories();
      setCategories(data);
    } catch (error) {
      showToast('Failed to load categories: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        parentId: formData.parentId ? parseInt(formData.parentId) : null
      };

      if (editingCategory) {
        await adminService.updateCategory(editingCategory.categoryId, payload);
      } else {
        await adminService.createCategory(payload);
      }
      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', parentId: null });
      fetchCategories();
      showToast(editingCategory ? 'Category updated successfully' : 'Category created successfully', 'success');
    } catch (error) {
      showToast('Error: ' + (error.response?.data || error.message), 'error');
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      parentId: category.parent?.categoryId || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }
    try {
      await adminService.deleteCategory(categoryId);
      fetchCategories();
      showToast('Category deleted successfully', 'success');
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
          <h2 className="text-2xl font-black text-text-primary font-display">Categories</h2>
          <p className="text-text-secondary">Organize products into categories</p>
        </div>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingCategory(null);
            setFormData({ name: '', description: '', parentId: null });
          }}
          className="shadow-glow"
          icon={showForm ? X : Plus}
        >
          {showForm ? 'Cancel' : 'Add Category'}
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="mb-8 p-8 bg-white border border-gray-100 shadow-soft rounded-2xl">
              <h3 className="text-xl font-bold mb-8 text-text-primary border-b border-gray-100 pb-4">
                {editingCategory ? 'Edit Category' : 'New Category'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className={labelClass}>Category Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputClass}
                    placeholder="e.g., Summer Collection"
                  />
                </div>
                <div>
                  <label className={labelClass}>Parent Category</label>
                  <select
                    value={formData.parentId || ''}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">None (Top Level)</option>
                    {categories
                      .filter(cat => !editingCategory || cat.categoryId !== editingCategory.categoryId)
                      .map((cat) => (
                        <option key={cat.categoryId} value={cat.categoryId}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="mb-6">
                <label className={labelClass}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass}
                  rows="3"
                  placeholder="Category description..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  className="px-6 py-3 rounded-lg font-bold text-text-secondary hover:bg-gray-100 transition-colors"
                  onClick={() => {
                    setShowForm(false);
                    setEditingCategory(null);
                    setFormData({ name: '', description: '', parentId: null });
                  }}
                >
                  Cancel
                </button>
                <Button type="submit" variant="primary" className="shadow-lg">
                  {editingCategory ? 'Save Changes' : 'Create Category'}
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-primary-royal border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-text-secondary text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-bold">Category</th>
                <th className="px-6 py-4 font-bold">Description</th>
                <th className="px-6 py-4 font-bold">Parent</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {categories.map((category) => (
                <tr key={category.categoryId} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{category.name}</div>
                    <div className="text-xs text-text-muted font-mono mt-0.5 opacity-60">ID: {category.categoryId}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary max-w-xs truncate">
                    {category.description || '-'}
                  </td>
                  <td className="px-6 py-4 text-sm text-text-primary">
                    {category.parent ? (
                      <span className="bg-primary-light/20 text-primary-dark px-2 py-1 rounded-full text-xs font-semibold">
                        {category.parent.name}
                      </span>
                    ) : (
                      <span className="text-text-muted italic text-xs">Top Level</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(category)}
                        className="p-2 text-primary-royal hover:bg-primary-light/10 rounded-lg transition-colors"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(category.categoryId)}
                        className="p-2 text-accent-red hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center">
              <div className="bg-gray-100 rounded-full p-4 mb-4 text-gray-400">
                <Layers size={32} />
              </div>
              <p className="text-text-muted">No categories found. Create one to get started.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;

