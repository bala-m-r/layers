import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const HeroSection = () => {
    return (
        <div className="relative h-screen w-full overflow-hidden bg-white">
            {/* Animated Background */}
            <div className="absolute inset-0">
                <motion.div
                    animate={{
                        background: [
                            'linear-gradient(135deg, #005A9C 0%, #0073C7 50%, #FFFFFF 100%)',
                            'linear-gradient(135deg, #0073C7 0%, #005A9C 50%, #FFFFFF 100%)',
                            'linear-gradient(135deg, #005A9C 0%, #0073C7 50%, #FFFFFF 100%)',
                        ]
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                    className="w-full h-full opacity-10"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-white to-primary/10" />
                
                {/* Animated Shapes */}
                <motion.div
                    animate={{ 
                        x: [0, 100, 0],
                        y: [0, 50, 0],
                        rotate: [0, 180, 360]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-20 right-20 w-72 h-72 bg-primary/10 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{ 
                        x: [0, -80, 0],
                        y: [0, -60, 0],
                        rotate: [360, 180, 0]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-20 left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
                />
            </div>

            {/* Content Container */}
            <div className="relative z-10 h-full flex flex-col justify-center items-center text-center px-4 max-w-6xl mx-auto pt-20">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2, duration: 0.6, type: "spring" }}
                    className="flex items-center gap-3 mb-8"
                >
                    <motion.span 
                        animate={{ width: [48, 80, 48] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="h-[2px] bg-primary rounded-full"
                    />
                    <motion.span
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-primary font-black tracking-[0.5em] uppercase text-xs"
                    >
                        NEW COLLECTION 2025
                    </motion.span>
                    <motion.span 
                        animate={{ width: [48, 80, 48] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="h-[2px] bg-primary rounded-full"
                    />
                </motion.div>

                <motion.h1
                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.4, duration: 0.8, type: "spring", stiffness: 100 }}
                    className="text-6xl md:text-8xl lg:text-9xl font-black mb-8 leading-none tracking-tighter font-display"
                >
                    <span className="text-gradient">ELEVATE</span> <br />
                    <motion.span
                        animate={{ 
                            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                        }}
                        transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                        className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary-light to-primary bg-[length:200%_100%]"
                    >
                        EVERYDAY
                    </motion.span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="text-lg md:text-2xl text-text-secondary mb-12 max-w-2xl font-medium leading-relaxed"
                >
                    Discover the intersection of comfort and luxury. <br className="hidden md:block" /> Meticulous design meets premium materials.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    className="flex flex-col sm:flex-row gap-6"
                >
                    <motion.div
                        whileHover={{ scale: 1.05, y: -5 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Link
                            to="/shop"
                            className="group relative px-10 py-5 bg-gradient-primary text-white font-black uppercase tracking-wider rounded-full overflow-hidden shadow-glow hover:shadow-glow-lg transition-all duration-300 genz-button"
                        >
                            <span className="relative z-10 flex items-center gap-3">
                                Shop Now 
                                <motion.div
                                    animate={{ x: [0, 5, 0] }}
                                    transition={{ duration: 1.5, repeat: Infinity }}
                                >
                                    <ArrowRight className="w-5 h-5" />
                                </motion.div>
                            </span>
                        </Link>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.05, y: -5 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Link
                            to="/shop"
                            className="px-10 py-5 glass border-2 border-primary text-primary font-bold uppercase tracking-wider rounded-full hover:bg-primary/10 hover:border-primary-dark transition-all duration-300 genz-button"
                        >
                            View Lookbook
                        </Link>
                    </motion.div>
                </motion.div>
            </div>

            {/* Scroll Indicator */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2, duration: 1 }}
                className="absolute bottom-10 left-1/2 -translate-x-1/2 text-primary/60 flex flex-col items-center gap-3"
            >
                <motion.span
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="text-[10px] uppercase tracking-widest font-black"
                >
                    Scroll
                </motion.span>
                <motion.div
                    animate={{ height: [48, 60, 48] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="w-[2px] bg-gradient-to-b from-primary via-primary/50 to-transparent rounded-full"
                />
            </motion.div>
        </div>
    );
};

export default HeroSection;
