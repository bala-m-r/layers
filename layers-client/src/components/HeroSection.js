import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
    return (
        <div className="relative h-screen w-full overflow-hidden bg-gray-900">
            {/* Background Image/Video Placeholder */}
            <div className="absolute inset-0">
                <img
                    src="https://images.unsplash.com/photo-1490481651871-ab253afd2d33?q=80&w=2070&auto=format&fit=crop"
                    alt="Hero Background"
                    className="w-full h-full object-cover opacity-50 scale-105 animate-pulse-slow"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background-default via-black/40 to-black/30" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20" />
            </div>

            {/* Content Container */}
            <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4 max-w-6xl mx-auto pt-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.8 }}
                    className="flex items-center gap-2 mb-6"
                >
                    <span className="h-[1px] w-12 bg-white/60"></span>
                    <span className="text-white/90 font-bold tracking-[0.4em] uppercase text-xs">New Collection 2025</span>
                    <span className="h-[1px] w-12 bg-white/60"></span>
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="text-6xl md:text-8xl lg:text-9xl font-black text-white mb-8 leading-none tracking-tighter font-display"
                >
                    ELEVATE <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-500">
                        EVERYDAY
                    </span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="text-lg md:text-2xl text-gray-200 mb-12 max-w-2xl font-light leading-relaxed"
                >
                    Discover the intersection of comfort and luxury. <br className="hidden md:block" /> Meticulous design meets premium materials.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    className="flex flex-col sm:flex-row gap-6"
                >
                    <Link
                        to="/shop"
                        className="group relative px-10 py-5 bg-white text-primary-royal font-black uppercase tracking-wider rounded-full overflow-hidden shadow-glow hover:shadow-xl hover:scale-105 transition-all duration-300"
                    >
                        <span className="relative z-10 flex items-center gap-3">
                            Shop Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </span>
                    </Link>

                    <Link
                        to="/shop"
                        className="px-10 py-5 bg-white/10 backdrop-blur-md border border-white/20 text-white font-bold uppercase tracking-wider rounded-full hover:bg-white/20 hover:border-white/40 transition-all duration-300"
                    >
                        View Lookbook
                    </Link>
                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2, duration: 1 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/50 flex flex-col items-center gap-3"
            >
                <span className="text-[10px] uppercase tracking-widest font-bold">Scroll</span>
                <div className="w-[1px] h-12 bg-gradient-to-b from-white via-white/50 to-transparent" />
            </motion.div>
        </div>
    );
};

export default HeroSection;
