import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const CategoryItem = ({ size, image, title, subtitle, className = "" }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`relative group overflow-hidden rounded-3xl ${className}`}>
      <Link to="/shop">
        <div className="absolute inset-0 bg-gray-900">
          <img
            src={image}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 md:opacity-60 group-hover:opacity-80 transition-opacity" />
        </div>

        <div className="absolute bottom-0 left-0 p-4 md:p-6 lg:p-8 w-full">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-white/90 text-xs md:text-sm font-black uppercase tracking-wider mb-1 md:mb-2">
                {subtitle}
              </p>
              <h3 className="text-xl md:text-2xl lg:text-3xl font-black text-white leading-tight">
                {title}
              </h3>
            </div>
            <div className="bg-white/20 backdrop-blur-md p-1.5 md:p-2 rounded-full opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex-shrink-0">
              <ArrowUpRight className="text-white w-4 h-4 md:w-5 md:h-5 lg:w-6 lg:h-6" />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

const CategoryGrid = () => {
  return (
    <section className="py-12 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 md:mb-12 gap-4">
          <div>
            <h2 className="text-2xl md:text-4xl font-black text-gradient mb-2">
              SHOP BY CATEGORY
            </h2>
            <p className="text-text-secondary text-sm md:text-base">
              Curated collections for every occasion
            </p>
          </div>
          <Link
            to="/shop"
            className="flex items-center gap-2 text-primary font-black hover:text-primary-dark transition-colors text-sm md:text-base">
            View All <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 md:gap-4 md:h-[600px]">
          {/* Main Large Item - Men */}
          <CategoryItem
            className="md:col-span-2 md:row-span-2 h-64 sm:h-80 md:h-full"
            image="https://i.pinimg.com/736x/99/a6/65/99a6655f3480426e5221916bb9383ab0.jpg"
            title="MEN'S COLLECTION"
            subtitle="Timeless Essentials"
          />

          {/* Medium Item - Women */}
          <CategoryItem
            className="md:col-span-1 md:row-span-2 h-48 sm:h-64 md:h-full"
            image="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1964&auto=format&fit=crop"
            title="WOMEN"
            subtitle="Modern Chic"
          />

          {/* Small Items Stacked */}
          <div className="md:col-span-1 md:row-span-2 flex flex-col gap-3 md:gap-4 h-full">
            <CategoryItem
              className="flex-1 h-48 sm:h-64 md:h-auto"
              image="https://images.unsplash.com/photo-1523293188086-b5191ee14078?q=80&w=2069&auto=format&fit=crop"
              title="ACCESSORIES"
              subtitle="Finishing Touches"
            />
            <CategoryItem
              className="flex-1 h-48 sm:h-64 md:h-auto"
              image="https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2070&auto=format&fit=crop"
              title="FOOTWEAR"
              subtitle="Step Up"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
