import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import ProductCard from './ProductCard';
// Assuming we recycle the ProductCard but we might need to wrap it or pass styling props
// For now, let's use a mock list to simulate the slider look
import { ArrowLeft, ArrowRight } from 'lucide-react';

const TrendingSlider = () => {
    const scrollRef = useRef(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    // Mock Data
    const products = [
        { productId: 101, name: "Oversized Heavyweight Tee", brand: "LAYERS STUDIO", basePrice: 4500, description: "Premium cotton blend with drop shoulder fit.", images: [{ imageUrl: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=1964&auto=format&fit=crop" }] },
        { productId: 102, name: "Pleated Wide Leg Trousers", brand: "LAYERS FORMAL", basePrice: 8200, description: "Japanese crepe fabric with defined pleats.", images: [{ imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=1887&auto=format&fit=crop" }] },
        { productId: 103, name: "Constructed Wool Blazer", brand: "LAYERS ARCHIVE", basePrice: 15400, description: "Structured shoulder with modern lapel.", images: [{ imageUrl: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=1936&auto=format&fit=crop" }] },
        { productId: 104, name: "Silk Touch Shirt", brand: "LAYERS ESSENTIALS", basePrice: 6200, description: "Breathable viscose blend for summer.", images: [{ imageUrl: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?q=80&w=1888&auto=format&fit=crop" }] },
        { productId: 105, name: "Leather Chelsea Boots", brand: "LAYERS FOOTWEAR", basePrice: 12000, description: "Genuine leather with durable sole.", images: [{ imageUrl: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1935&auto=format&fit=crop" }] },
    ];

    const checkScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    useEffect(() => {
        checkScroll();
        window.addEventListener('resize', checkScroll);
        return () => window.removeEventListener('resize', checkScroll);
    }, []);

    const scroll = (direction) => {
        if (scrollRef.current) {
            const amount = direction === 'left' ? -400 : 400;
            scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
            setTimeout(checkScroll, 300);
        }
    };

    return (
        <section className="py-20 bg-background-paper overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center mb-10">
                    <h2 className="text-4xl font-black text-text-primary">TRENDING NOW</h2>
                    <div className="flex gap-2">
                        <button
                            onClick={() => scroll('left')}
                            disabled={!canScrollLeft}
                            className={`p-3 rounded-full border border-gray-200 transition-all ${!canScrollLeft ? 'opacity-30 cursor-not-allowed' : 'hover:bg-primary-royal hover:border-primary-royal hover:text-white'}`}
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            disabled={!canScrollRight}
                            className={`p-3 rounded-full border border-gray-200 transition-all ${!canScrollRight ? 'opacity-30 cursor-not-allowed' : 'hover:bg-primary-royal hover:border-primary-royal hover:text-white'}`}
                        >
                            <ArrowRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div
                    ref={scrollRef}
                    onScroll={checkScroll}
                    className="flex gap-8 overflow-x-auto scrollbar-hide pb-10 -mx-4 px-4 scroll-smooth"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {products.map((product) => (
                        <div key={product.productId} className="min-w-[300px] md:min-w-[350px]">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TrendingSlider;
