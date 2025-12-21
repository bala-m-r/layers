import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { productService } from '../../services/productService';
import { useToast } from '../../contexts/ToastContext';
import { Trash2, Edit, Plus, X, Image as ImageIcon, Search, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils/cn';
import Button from '../Button';

const ProductManagement = () => {
  const { showToast } = useToast();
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
    variants: [{ size: '', color: '', price: '', stock: '', imageUrls: [''] }],
    imageUrls: [''], // Product-level fallback images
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
      showToast('Failed to load products: ' + error.message, 'error');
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
            imageUrls: (v.imageUrls || []).filter(url => url.trim() !== ''),
          })),
        imageUrls: formData.imageUrls.filter(url => url.trim() !== ''),
      };

      if (editingProduct) {
        await adminService.updateProduct(editingProduct.productId, productData);
      } else {
        await adminService.createProduct(productData);
      }
      setShowForm(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
      showToast(editingProduct ? 'Product updated successfully' : 'Product created successfully', 'success');
    } catch (error) {
      showToast('Error: ' + (error.response?.data || error.message), 'error');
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
      variants: [...formData.variants, { size: '', color: '', price: '', stock: '', imageUrls: [''] }],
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

  const addVariantImage = (variantIndex) => {
    const newVariants = [...formData.variants];
    if (!newVariants[variantIndex].imageUrls) {
      newVariants[variantIndex].imageUrls = [''];
    } else {
      newVariants[variantIndex].imageUrls.push('');
    }
    setFormData({ ...formData, variants: newVariants });
  };

  const removeVariantImage = (variantIndex, imageIndex) => {
    const newVariants = [...formData.variants];
    newVariants[variantIndex].imageUrls = newVariants[variantIndex].imageUrls.filter((_, i) => i !== imageIndex);
    setFormData({ ...formData, variants: newVariants });
  };

  const updateVariantImage = (variantIndex, imageIndex, value) => {
    const newVariants = [...formData.variants];
    newVariants[variantIndex].imageUrls[imageIndex] = value;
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
            imageUrls: v.images?.length > 0 
              ? v.images.map(img => img.imageUrl)
              : [''],
          }))
          : [{ size: '', color: '', price: '', stock: '', imageUrls: [''] }],
        imageUrls: fullProduct.images?.length > 0
          ? fullProduct.images.map(img => img.imageUrl)
          : [''],
      });
      setShowForm(true);
    } catch (error) {
      showToast('Failed to load product details: ' + error.message, 'error');
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) {
      return;
    }
    try {
      await adminService.deleteProduct(productId);
      fetchProducts();
      showToast(editingProduct ? 'Product updated successfully' : 'Product created successfully', 'success');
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
          <h2 className="text-2xl font-black text-text-primary font-display">Products</h2>
          <p className="text-text-secondary">Manage inventory and product variants</p>
        </div>
        <Button
          onClick={() => {
            setShowForm(!showForm);
            setEditingProduct(null);
            resetForm();
          }}
          className="shadow-glow"
          icon={showForm ? X : Plus}
        >
          {showForm ? 'Cancel' : 'Add Product'}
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
                {editingProduct ? 'Edit Product' : 'New Product Details'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className={labelClass}>Category *</label>
                  <select
                    required
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className={inputClass}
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
                  <label className={labelClass}>Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className={inputClass}
                    placeholder="Short Name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className={labelClass}>Brand</label>
                  <input
                    type="text"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    className={inputClass}
                    placeholder="Brand Name"
                  />
                </div>
                <div>
                  <label className={labelClass}>Base Price (₹) *</label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    min="0"
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: e.target.value })}
                    className={inputClass}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className={labelClass}>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={inputClass}
                  rows="4"
                  placeholder="Detailed product description..."
                />
              </div>

              {/* Variants */}
              <div className="mb-8 bg-background-subtle p-6 rounded-xl border border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-xs font-bold text-text-primary uppercase tracking-wider">Product Variants</label>
                  <button type="button" onClick={addVariant} className="text-primary-royal font-bold text-xs hover:underline flex items-center gap-1">
                    <Plus size={14} /> Add Variant
                  </button>
                </div>
                <div className="space-y-6">
                  {formData.variants.map((variant, index) => (
                    <div key={index} className="bg-white p-4 rounded-xl border-2 border-primary/10">
                      {/* Variant Basic Info */}
                      <div className="grid grid-cols-12 gap-3 items-center mb-4">
                        <div className="col-span-3">
                          <input
                            type="text"
                            placeholder="Size"
                            value={variant.size}
                            onChange={(e) => updateVariant(index, 'size', e.target.value)}
                            className={cn(inputClass, "bg-white py-2")}
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="text"
                            placeholder="Color"
                            value={variant.color}
                            onChange={(e) => updateVariant(index, 'color', e.target.value)}
                            className={cn(inputClass, "bg-white py-2")}
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Price"
                            value={variant.price}
                            onChange={(e) => updateVariant(index, 'price', e.target.value)}
                            className={cn(inputClass, "bg-white py-2")}
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="number"
                            placeholder="Stock"
                            value={variant.stock}
                            onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                            className={cn(inputClass, "bg-white py-2")}
                          />
                        </div>
                        <div className="col-span-1 flex justify-center">
                          <button
                            type="button"
                            onClick={() => removeVariant(index)}
                            className="text-accent-red hover:text-red-600 p-2 hover:bg-red-50 rounded-full transition-colors"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>

                      {/* Variant Images */}
                      <div className="border-t border-primary/10 pt-4">
                        <div className="flex justify-between items-center mb-3">
                          <label className="text-xs font-bold text-primary uppercase tracking-wider">
                            Variant Images ({variant.size} / {variant.color})
                          </label>
                          <button
                            type="button"
                            onClick={() => addVariantImage(index)}
                            className="text-primary font-bold text-xs hover:underline flex items-center gap-1"
                          >
                            <ImageIcon size={14} /> Add Image
                          </button>
                        </div>
                        <div className="space-y-2">
                          {(variant.imageUrls || ['']).map((imageUrl, imgIndex) => (
                            <div key={imgIndex} className="flex gap-2 items-center">
                              <input
                                type="text"
                                placeholder="Image URL"
                                value={imageUrl}
                                onChange={(e) => updateVariantImage(index, imgIndex, e.target.value)}
                                className={cn(inputClass, "bg-white py-2 flex-1")}
                              />
                              <button
                                type="button"
                                onClick={() => removeVariantImage(index, imgIndex)}
                                className="text-accent-red hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Images */}
              <div className="mb-8 p-6 border-2 border-dashed border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
                <div className="flex justify-between items-center mb-4">
                  <label className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
                    <ImageIcon size={16} /> Image URLs
                  </label>
                  <button type="button" onClick={addImageUrl} className="text-primary-royal font-bold text-xs hover:underline flex items-center gap-1">
                    <Plus size={14} /> Add URL
                  </button>
                </div>
                <div className="space-y-3">
                  {formData.imageUrls.map((url, index) => (
                    <div key={index} className="flex gap-3">
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/photo-..."
                        value={url}
                        onChange={(e) => updateImageUrl(index, e.target.value)}
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => removeImageUrl(index)}
                        className="text-red-400 hover:text-red-600 px-2"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <button
                  type="button"
                  className="px-6 py-3 rounded-lg font-bold text-text-secondary hover:bg-gray-100 transition-colors"
                  onClick={() => {
                    setShowForm(false);
                    setEditingProduct(null);
                    resetForm();
                  }}
                >
                  Cancel
                </button>
                <Button type="submit" variant="primary" className="shadow-lg">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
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
          {/* Toolbar */}
          <div className="p-4 border-b border-gray-100 flex items-center gap-4 bg-gray-50/50">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-royal/20 text-sm"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 hover:bg-white hover:shadow-sm transition-all">
              <Filter size={16} /> Filters
            </button>
          </div>

          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-text-secondary text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-bold">Product</th>
                <th className="px-6 py-4 font-bold">Category</th>
                <th className="px-6 py-4 font-bold">Brand</th>
                <th className="px-6 py-4 font-bold">Price</th>
                <th className="px-6 py-4 font-bold">Variants</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((product) => (
                <tr key={product.productId} className="hover:bg-gray-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{product.name}</div>
                    <div className="text-xs text-text-muted font-mono mt-0.5 opacity-60">#{product.productId}...</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-semibold">{product.category?.name || '-'}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary font-medium">{product.brand || '-'}</td>
                  <td className="px-6 py-4 font-bold text-text-primary">₹{product.basePrice?.toFixed(2) || '0.00'}</td>
                  <td className="px-6 py-4">
                    <span className="bg-blue-50 text-blue-600 py-1 px-3 rounded-full text-xs font-bold border border-blue-100">
                      {product.variants?.length || 0} variants
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 text-primary-royal hover:bg-primary-light/10 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(product.productId)}
                        className="p-2 text-accent-red hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {products.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-text-muted">No products found. Start by adding one.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductManagement;

