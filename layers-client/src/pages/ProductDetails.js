import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById } from '../store/slices/productSlice';
import { addToCart } from '../store/slices/cartSlice';
import Button from '../components/Button';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentProduct, loading } = useSelector((state) => state.product);
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchProductById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentProduct?.variants?.length > 0) {
      const defaultVariant = currentProduct.variants[0];
      setSelectedVariant(defaultVariant);
      setSelectedSize(defaultVariant.size);
    }
  }, [currentProduct]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Please login to add items to cart');
      navigate('/login');
      return;
    }
    if (!selectedVariant) {
      alert('Please select a size');
      return;
    }
    try {
      await dispatch(addToCart({ variantId: selectedVariant.variantId, quantity })).unwrap();
      alert('Item added to cart successfully!');
    } catch (error) {
      alert('Failed to add item to cart: ' + (error.message || 'Unknown error'));
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      alert('Please login to continue');
      navigate('/login');
      return;
    }
    if (!selectedVariant) {
      alert('Please select a size');
      return;
    }
    try {
      await dispatch(addToCart({ variantId: selectedVariant.variantId, quantity })).unwrap();
      navigate('/checkout');
    } catch (error) {
      alert('Failed to add item to cart: ' + (error.message || 'Unknown error'));
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!currentProduct) {
    return <div className="text-center py-12">Product not found</div>;
  }

  const images = currentProduct.images || [];
  const availableSizes = [...new Set(currentProduct.variants?.map(v => v.size) || [])];

  return (
    <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div>
          <div className="relative mb-4">
            <img
              src={images[currentImageIndex]?.imageUrl || '/placeholder-image.jpg'}
              alt={currentProduct.name}
              className="w-full h-96 object-cover rounded-lg"
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {images.map((image, index) => (
              <img
                key={image.imageId}
                src={image.imageUrl}
                alt={`${currentProduct.name} ${index + 1}`}
                className={`w-full h-24 object-cover rounded cursor-pointer border-2 ${
                  index === currentImageIndex ? 'border-primary-royal' : 'border-transparent'
                }`}
                onClick={() => setCurrentImageIndex(index)}
                onMouseEnter={() => setCurrentImageIndex(index)}
              />
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div>
          <h1 className="text-3xl font-bold mb-4">{currentProduct.name}</h1>
          <p className="text-2xl font-bold text-primary-royal mb-4">
            ₹{selectedVariant?.price ? selectedVariant.price.toFixed(2) : (currentProduct.basePrice || 0).toFixed(2)}
          </p>
          <p className="text-gray-600 mb-6">{currentProduct.description}</p>

          {/* Size Selector */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Size</label>
            <div className="flex gap-2">
              {availableSizes.map((size) => {
                const variant = currentProduct.variants.find(v => v.size === size);
                const isInStock = variant?.inventory?.stock > 0;
                return (
                  <button
                    key={size}
                    onClick={() => {
                      setSelectedSize(size);
                      setSelectedVariant(variant);
                    }}
                    disabled={!isInStock}
                    className={`px-4 py-2 border-2 rounded ${
                      selectedSize === size
                        ? 'border-primary-royal bg-primary-powder'
                        : 'border-gray-300'
                    } ${!isInStock ? 'opacity-50 cursor-not-allowed' : 'hover:border-primary-royal'}`}
                  >
                    {size}
                    {!isInStock && ' (Out of Stock)'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Quantity</label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-1 border rounded"
              >
                -
              </button>
              <span className="text-lg">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                disabled={selectedVariant?.inventory?.stock <= quantity}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                +
              </button>
              {selectedVariant?.inventory && (
                <span className="text-sm text-gray-600">
                  {selectedVariant.inventory.stock} available
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-6">
            <Button
              onClick={handleAddToCart}
              variant="secondary"
              className="flex-1"
            >
              Add to Cart
            </Button>
            <Button
              onClick={handleBuyNow}
              variant="primary"
              className="flex-1"
            >
              Buy Now
            </Button>
          </div>

          {/* Pincode Check */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2">Check Delivery</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter pincode"
                className="flex-1 border rounded px-3 py-2"
                maxLength={6}
              />
              <Button variant="outline">Check</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;

