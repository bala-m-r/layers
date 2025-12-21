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
      className="min-h-screen bg-white"
    >
      <HeroSection />

      <div className="relative z-20 -mt-20">
        <CategoryGrid />
      </div>

      <div className="py-10">
        <TrendingSlider />
      </div>

      {/* Brand Story Section */}
      <section className="py-32 bg-gradient-primary text-white relative overflow-hidden">
        <motion.div
          animate={{
            backgroundPosition: ['0% 0%', '100% 100%', '0% 0%']
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 bg-gradient-to-br from-primary via-primary-light to-primary-dark bg-[length:200%_200%]"
        />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto px-4 text-center relative z-10"
        >
          <motion.h2
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-sm font-black tracking-[0.5em] uppercase mb-6 text-white/90"
          >
            Our Philosophy
          </motion.h2>
          <h3 className="text-4xl md:text-7xl font-black mb-10 leading-tight font-display drop-shadow-lg">
            WE BELIEVE IN<br />
            <motion.span
              animate={{ 
                textShadow: [
                  '0 0 20px rgba(255,255,255,0.5)',
                  '0 0 40px rgba(255,255,255,0.8)',
                  '0 0 20px rgba(255,255,255,0.5)'
                ]
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              LAYERS OF QUALITY
            </motion.span>
          </h3>
          <p className="text-lg md:text-2xl text-white/90 leading-relaxed font-medium max-w-3xl mx-auto">
            Founded in 2025, <span className="font-horizon">Layers</span> was born from a desire to strip back fashion to its essence. No loud logos, just impeccable silhouettes and fabric that speaks for itself.
          </p>
        </motion.div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="glass rounded-[3rem] p-10 md:p-24 shadow-floating text-center relative overflow-hidden border-2 border-primary/20"
          >
            <motion.div
              animate={{
                x: [0, 50, 0],
                y: [0, -50, 0],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] transform pointer-events-none"
            />
            <motion.div
              animate={{
                x: [0, -50, 0],
                y: [0, 50, 0],
                scale: [1, 1.2, 1]
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] transform pointer-events-none"
            />

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-black mb-6 relative z-10 font-display text-gradient"
            >
              Join the Inner Circle
            </motion.h2>
            <p className="text-text-secondary mb-10 max-w-xl mx-auto relative z-10 text-lg font-medium">
              Subscribe to receive early access to new drops, exclusive editorial content, and member-only events.
            </p>

            <motion.form
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="max-w-md mx-auto flex gap-3 relative z-10"
            >
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 rounded-full glass border-2 border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all font-medium text-primary placeholder:text-primary/50"
              />
              <motion.button
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                className="px-8 py-4 bg-gradient-primary text-white rounded-full font-black hover:shadow-glow-lg transition-all shadow-glow genz-button"
              >
                Subscribe
              </motion.button>
            </motion.form>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
};

export default Home;
