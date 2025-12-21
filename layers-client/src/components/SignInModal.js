import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, LogIn } from 'lucide-react';
import Button from './Button';

const SignInModal = ({ isOpen, onClose, message = 'Please sign in to continue' }) => {
  const navigate = useNavigate();

  const handleSignIn = () => {
    onClose();
    navigate('/login');
  };

  const handleSignUp = () => {
    onClose();
    navigate('/signup');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[150]"
          />
          
          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[160] bg-white rounded-2xl p-6 md:p-8 shadow-2xl max-w-md w-[90vw] border-2 border-primary/20"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-xl">
                  <LogIn size={24} className="text-primary" />
                </div>
                <h2 className="text-2xl font-black text-primary font-display">Sign In Required</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-primary/10 rounded-xl transition-colors"
              >
                <X size={20} className="text-primary" />
              </button>
            </div>

            <p className="text-text-secondary mb-6 text-base font-medium">
              {message}
            </p>

            <div className="space-y-3">
              <Button
                onClick={handleSignIn}
                variant="primary"
                className="w-full py-3 text-base shadow-glow"
              >
                Sign In
              </Button>
              <Button
                onClick={handleSignUp}
                variant="outline"
                className="w-full py-3 text-base"
              >
                Create Account
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SignInModal;

