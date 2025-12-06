import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import Button from '../Button';

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    description: '',
    brand: '',
    basePrice: '',
    variants: [{ size: '', color: '', price: '', stock: '' }],
    imageUrls: [''],
  });

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await productService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productService.getProducts({ page: 0, size: 100 });
      setProducts(response.content || []);
    } catch (error) {
      alert('Failed to load products: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...formData,
        categoryId: parseInt(formData.categoryId),
        basePrice: parseFloat(formData.basePrice),
        variants: formData.variants
          .filter(v => v.size && v.color && v.price && v.stock)
          .map(v => ({
            size: v.size,
            color: v.color,
            price: parseFloat(v.price),
            stock: parseInt(v.stock),
          })),
        imageUrls: formData.imageUrls.filter(url => url.trim() !== ''),
      };

      if (editingProduct) {
        await adminService.updateProduct(editingProduct.productId, productData);
        alert('Product updated successfully!');
      } else {
        await adminService.createProduct(productData);
        alert('Product created successfully!');
      }
      setShowForm(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error) {
      alert('Error: ' + (error.response?.data || error.message));
    }
  };

  const resetForm = () => {
    setFormData({
      categoryId: '',
      name: '',
      description: '',
      brand: '',
      basePrice: '',
      variants: [{ size: '', color: '', price: '', stock: '' }],
      imageUrls: [''],
    });
  };

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [...formData.variants, { size: '', color: '', price: '', stock: '' }],
    });
  };

  const removeVariant = (index) => {
    setFormData({
      ...formData,
      variants: formData.variants.filter((_, i) => i !== index),
    });
  };

  const updateVariant = (index, field, value) => {
    const newVariants = [...formData.variants];
    newVariants[index][field] = value;
    setFormData({ ...formData, variants: newVariants });
  };

  const addImageUrl = () => {
    setFormData({
      ...formData,
      imageUrls: [...formData.imageUrls, ''],
    });
  };

  const removeImageUrl = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };

  const updateImageUrl = (index, value) => {
    const newImageUrls = [...formData.imageUrls];
    newImageUrls[index] = value;
    setFormData({ ...formData, imageUrls: newImageUrls });
  };

  const handleEdit = async (product) => {
    try {
      // Fetch full product details with variants and images
      const fullProduct = await productService.getProductById(product.productId);
      setEditingProduct(fullProduct);
      setFormData({
        categoryId: fullProduct.category?.categoryId || '',
        name: fullProduct.name,
        description: fullProduct.description || '',
        brand: fullProduct.brand || '',
        basePrice: fullProduct.basePrice || '',
        variants: fullProduct.variants?.length > 0
          ? fullProduct.variants.map(v => ({
              size: v.size || '',
              color: v.color || '',
              price: v.price || '',
              stock: v.inventory?.stock || '',
            }))
          : [{ size: '', color: '', price: '', stock: '' }],
        imageUrls: fullProduct.images?.length > 0
          ? fullProduct.images.map(img => img.imageUrl)
          : [''],
      });
      setShowForm(true);
    } catch (error) {
      alert('Failed to load product details: ' + error.message);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    try {
      await adminService.deleteProduct(productId);
      alert('Product deleted successfully!');
      fetchProducts();
    } catch (error) {
      alert('Error: ' + (error.response?.data || error.message));
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Product Management</h2>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingProduct(null);
            resetForm();
          }}
          variant="primary"
        >
          {showForm ? 'Cancel' : '+ Add Product'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-6 bg-background-bone rounded-lg">
          <h3 className="text-xl font-semibold mb-4">
            {editingProduct ? 'Edit Product' : 'Create New Product'}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Category *</label>
              <select
                required
                value={formData.categoryId}
                onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                className="w-full border rounded px-3 py-2"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.categoryId} value={cat.categoryId}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="e.g., Classic White Shirt"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Brand</label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="e.g., Layers"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Base Price (₹) *</label>
              <input
                type="number"
                required
                step="0.01"
                min="0"
                value={formData.basePrice}
                onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                className="w-full border rounded px-3 py-2"
                placeholder="999.00"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full border rounded px-3 py-2"
              rows="3"
              placeholder="Product description..."
            />
          </div>

          {/* Variants */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold">Product Variants</label>
              <Button type="button" onClick={addVariant} variant="outline" className="text-sm">
                + Add Variant
              </Button>
            </div>
            {formData.variants.map((variant, index) => (
              <div key={index} className="grid grid-cols-5 gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Size (S/M/L/XL)"
                  value={variant.size}
                  onChange={(e) => updateVariant(index, 'size', e.target.value)}
                  className="border rounded px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Color"
                  value={variant.color}
                  onChange={(e) => updateVariant(index, 'color', e.target.value)}
                  className="border rounded px-3 py-2"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  value={variant.price}
                  onChange={(e) => updateVariant(index, 'price', e.target.value)}
                  className="border rounded px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={variant.stock}
                  onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                  className="border rounded px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() => removeVariant(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {/* Images */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-semibold">Image URLs</label>
              <Button type="button" onClick={addImageUrl} variant="outline" className="text-sm">
                + Add Image
              </Button>
            </div>
            {formData.imageUrls.map((url, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={url}
                  onChange={(e) => updateImageUrl(index, e.target.value)}
                  className="flex-1 border rounded px-3 py-2"
                />
                <button
                  type="button"
                  onClick={() => removeImageUrl(index)}
                  className="text-red-600 hover:text-red-800 px-3"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="primary">
              {editingProduct ? 'Update' : 'Create'} Product
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowForm(false);
                setEditingProduct(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12">Loading products...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-primary-powder">
                <th className="border px-4 py-3 text-left">ID</th>
                <th className="border px-4 py-3 text-left">Name</th>
                <th className="border px-4 py-3 text-left">Category</th>
                <th className="border px-4 py-3 text-left">Brand</th>
                <th className="border px-4 py-3 text-left">Price</th>
                <th className="border px-4 py-3 text-left">Variants</th>
                <th className="border px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.productId} className="hover:bg-gray-50">
                  <td className="border px-4 py-3">{product.productId}</td>
                  <td className="border px-4 py-3 font-semibold">{product.name}</td>
                  <td className="border px-4 py-3">{product.category?.name || '-'}</td>
                  <td className="border px-4 py-3">{product.brand || '-'}</td>
                  <td className="border px-4 py-3">₹{product.basePrice?.toFixed(2) || '0.00'}</td>
                  <td className="border px-4 py-3">{product.variants?.length || 0}</td>
                  <td className="border px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="text-blue-600 hover:text-blue-800 font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(product.productId)}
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
          {products.length === 0 && (
            <div className="text-center py-12 text-gray-500">No products found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductManagement;

