import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import Button from '../Button';

const CategoryManagement = () => {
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
      alert('Failed to load categories: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await adminService.updateCategory(editingCategory.categoryId, formData);
        alert('Category updated successfully!');
      } else {
        await adminService.createCategory(formData);
        alert('Category created successfully!');
      }
      setShowForm(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', parentId: null });
      fetchCategories();
    } catch (error) {
      alert('Error: ' + (error.response?.data || error.message));
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
      parentId: category.parent?.categoryId || null,
    });
    setShowForm(true);
  };

  const handleDelete = async (categoryId) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }
    try {
      await adminService.deleteCategory(categoryId);
      alert('Category deleted successfully!');
      fetchCategories();
    } catch (error) {
      alert('Error: ' + (error.response?.data || error.message));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Category Management</h2>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingCategory(null);
            setFormData({ name: '', description: '', parentId: null });
          }}
          variant="primary"
        >
          {showForm ? 'Cancel' : '+ Add Category'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-background-bone rounded-lg">
          <h3 className="text-xl font-semibold mb-4">
            {editingCategory ? 'Edit Category' : 'Create New Category'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Category Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="e.g., Shirts, Pants"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Parent Category</label>
              <select
                value={formData.parentId || ''}
                onChange={(e) => setFormData({ ...formData, parentId: e.target.value ? parseInt(e.target.value) : null })}
                className="w-full border rounded px-3 py-2"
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
          <div className="mt-4">
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border rounded px-3 py-2"
              rows="3"
              placeholder="Category description..."
            />
          </div>
          <div className="mt-4 flex gap-2">
            <Button type="submit" variant="primary">
              {editingCategory ? 'Update' : 'Create'} Category
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setEditingCategory(null);
                setFormData({ name: '', description: '', parentId: null });
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12">Loading categories...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-powder">
                <th className="border px-4 py-3 text-left">ID</th>
                <th className="border px-4 py-3 text-left">Name</th>
                <th className="border px-4 py-3 text-left">Description</th>
                <th className="border px-4 py-3 text-left">Parent</th>
                <th className="border px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.categoryId} className="hover:bg-gray-50">
                  <td className="border px-4 py-3">{category.categoryId}</td>
                  <td className="border px-4 py-3 font-semibold">{category.name}</td>
                  <td className="border px-4 py-3 text-gray-600">
                    {category.description || '-'}
                  </td>
                  <td className="border px-4 py-3">
                    {category.parent?.name || '-'}
                  </td>
                  <td className="border px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(category)}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(category.categoryId)}
                        className="text-red-600 hover:text-red-800 font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {categories.length === 0 && (
            <div className="text-center py-12 text-gray-500">No categories found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;

