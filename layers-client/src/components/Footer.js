import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Linkedin, Heart } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-background-subtle pt-20 pb-10 border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
                    {/* Brand */}
                    <div className="col-span-1 md:col-span-1">
                        <Link to="/" className="inline-block mb-6">
                            <span className="text-2xl font-black tracking-tighter text-text-primary">
                                LAYERS
                                <span className="text-accent-red font-bold text-3xl leading-none inline-block transform translate-y-0.5">.</span>
                            </span>
                        </Link>
                        <p className="text-text-secondary text-base leading-relaxed mb-6">
                            Redefining perception through silhouette and texture. Quality that speaks for itself.
                        </p>
                        <div className="flex space-x-4">
                            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, index) => (
                                <a
                                    key={index}
                                    href="#"
                                    className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-text-secondary hover:bg-primary-royal hover:text-white transition-all duration-300"
                                >
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links */}
                    <div>
                        <h4 className="font-display font-bold text-lg mb-6 text-text-primary">Shop</h4>
                        <ul className="space-y-4">
                            {['New Arrivals', 'Best Sellers', 'Men', 'Women', 'Accessories'].map((item) => (
                                <li key={item}>
                                    <Link to="/shop" className="text-text-secondary hover:text-primary-royal transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h4 className="font-display font-bold text-lg mb-6 text-text-primary">Support</h4>
                        <ul className="space-y-4">
                            {['Contact Us', 'FAQ', 'Shipping & Returns', 'Size Guide', 'Privacy Policy'].map((item) => (
                                <li key={item}>
                                    <Link to="#" className="text-text-secondary hover:text-primary-royal transition-colors">
                                        {item}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <h4 className="font-display font-bold text-lg mb-6 text-text-primary">Stay in the Loop</h4>
                        <p className="text-text-secondary mb-4">Subscribe for exclusive drops and early access.</p>
                        <form className="flex flex-col gap-3">
                            <input
                                type="email"
                                placeholder="Your email address"
                                className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-royal/20 focus:border-primary-royal transition-all bg-white"
                            />
                            <button className="w-full px-4 py-3 bg-primary-royal text-white rounded-lg font-semibold hover:bg-primary-dark transition-colors shadow-lg shadow-primary-royal/20">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>

                <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-text-muted text-sm">
                        © {new Date().getFullYear()} Layers Inc. All rights reserved.
                    </p>
                    <p className="text-text-muted text-sm flex items-center gap-1">
                        Made with <Heart size={14} className="text-accent-red fill-accent-red" /> in Design City
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
