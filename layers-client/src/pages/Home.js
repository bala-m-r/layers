import React from 'react';
import HeroSection from '../components/HeroSection';
import CategoryGrid from '../components/CategoryGrid';
import TrendingSlider from '../components/TrendingSlider';
import { motion } from 'framer-motion';

const Home = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-background-default"
    >
      <HeroSection />

      <div className="relative z-20 -mt-20">
        <CategoryGrid />
      </div>

      <div className="py-10">
        <TrendingSlider />
      </div>

      {/* Brand Story Section */}
      <section className="py-32 bg-primary-royal text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-sm font-bold tracking-[0.3em] uppercase mb-6 text-primary-light">Our Philosophy</h2>
          <h3 className="text-4xl md:text-7xl font-black mb-10 leading-tight font-display">WE BELIEVE IN<br />LAYERS OF QUALITY</h3>
          <p className="text-lg md:text-2xl text-white/80 leading-relaxed font-light max-w-3xl mx-auto">
            Founded in 2025, Layers was born from a desire to strip back fashion to its essence. No loud logos, just impeccable silhouettes and fabric that speaks for itself.
          </p>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 bg-background-default">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-[2.5rem] p-10 md:p-24 shadow-card text-center relative overflow-hidden border border-gray-100">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-light/40 rounded-full blur-[100px] transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-red/5 rounded-full blur-[100px] transform -translate-x-1/3 translate-y-1/3 pointer-events-none"></div>

            <h2 className="text-4xl md:text-5xl font-black mb-6 relative z-10 font-display text-text-primary">Join the Inner Circle</h2>
            <p className="text-text-secondary mb-10 max-w-xl mx-auto relative z-10 text-lg">Subscribe to receive early access to new drops, exclusive editorial content, and member-only events.</p>

            <form className="max-w-md mx-auto flex gap-2 relative z-10">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 rounded-full bg-background-subtle border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-royal focus:border-transparent transition-all font-medium"
              />
              <button className="px-8 py-4 bg-primary-royal text-text-light rounded-full font-bold hover:bg-primary-dark transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-95 duration-300">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </motion.div>
  );
};

export default Home;
