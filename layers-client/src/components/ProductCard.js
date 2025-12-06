import React from "react";
import { Link } from "react-router-dom";

const ProductCard = ({ product }) => {
  if (!product) return null;

  const primaryImage =
    product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const imageUrl = primaryImage?.imageUrl || "/placeholder-image.jpg";
  const basePrice = product.basePrice || 0;

  return (
    <Link
      to={`/product/${product.productId}`}
      className="group">
      <div className="bg-background-bone rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
        <div className="relative overflow-hidden aspect-square">
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
          {product.brand && (
            <div className="absolute top-2 left-2 bg-white px-2 py-1 rounded text-xs font-semibold">
              {product.brand}
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 text-gray-800 line-clamp-2">
            {product.name}
          </h3>
          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
            {product.description}
          </p>
          <div className="flex items-center justify-between">
            <span className="text-xl font-bold text-gray-600">
              ₹{basePrice.toFixed(2)}
            </span>
            <button className="bg-primary-powder text-gray-800 px-4 py-2 rounded hover:bg-opacity-80 transition-colors">
              Quick View
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
