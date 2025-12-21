import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white pt-12 md:pt-20 pb-6 md:pb-10 border-t-2 border-primary/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 mb-12 md:mb-16">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <Link to="/" className="inline-block mb-4 md:mb-6">
                            <span className="text-2xl md:text-3xl font-black tracking-tighter text-primary font-horizon">
                                LAYERS
                                <span className="text-accent-red font-bold text-3xl md:text-4xl leading-none inline-block transform translate-y-0.5">.</span>
                            </span>
                        </Link>
                        <p className="text-text-secondary text-sm md:text-base leading-relaxed mb-4 md:mb-6">
                            Redefining perception through silhouette and texture. Quality that speaks for itself.
                        </p>
                        <div className="flex space-x-3 md:space-x-4">
                            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, index) => (
                                <a
                                    key={index}
                                    href="#"
                                    className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-primary/10 shadow-sm flex items-center justify-center text-primary hover:bg-gradient-primary hover:text-white transition-all duration-300"
                                    aria-label={`Social media link ${index + 1}`}
                                >
                                    <Icon size={16} className="md:w-[18px] md:h-[18px]" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="font-display font-black text-base md:text-lg mb-4 md:mb-6 text-primary">Shop</h4>
                        <ul className="space-y-2 md:space-y-4">
                            {['New Arrivals', 'Best Sellers', 'Men', 'Women', 'Accessories'].map((item) => (
                                <li key={item}>
                                    <Link to="/shop" className="text-text-secondary hover:text-primary transition-colors text-sm md:text-base font-medium">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-display font-black text-base md:text-lg mb-4 md:mb-6 text-primary">Support</h4>
                        <ul className="space-y-2 md:space-y-4">
                            {['Contact Us', 'FAQ', 'Shipping & Returns', 'Size Guide', 'Privacy Policy'].map((item) => (
                                <li key={item}>
                                    <Link to="#" className="text-text-secondary hover:text-primary transition-colors text-sm md:text-base font-medium">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="font-display font-black text-base md:text-lg mb-4 md:mb-6 text-primary">Stay in the Loop</h4>
                        <p className="text-text-secondary mb-3 md:mb-4 text-sm md:text-base">Subscribe for exclusive drops and early access.</p>
                        <form className="flex flex-col gap-2 md:gap-3">
                            <input
                                type="email"
                                placeholder="Your email address"
                                className="w-full px-3 md:px-4 py-2.5 md:py-3 rounded-xl border-2 border-primary/30 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all bg-white text-primary placeholder:text-primary/50 text-sm md:text-base"
                            />
                            <button className="w-full px-4 py-2.5 md:py-3 bg-gradient-primary text-white rounded-xl font-black hover:shadow-glow transition-all shadow-glow text-sm md:text-base">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pt-6 md:pt-8 border-t-2 border-primary/10 flex flex-col md:flex-row justify-between items-center gap-3 md:gap-4">
                    <p className="text-text-secondary text-xs md:text-sm">
                        © {new Date().getFullYear()} <span className="font-horizon">Layers</span> Inc. All rights reserved.
                    </p>
                    <p className="text-text-secondary text-xs md:text-sm flex items-center gap-1">
                        Made with <Heart size={12} className="md:w-3.5 md:h-3.5 text-accent-red fill-accent-red" /> in Design City
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
