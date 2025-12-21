import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', isVisible, onClose, duration = 3000 }) => {
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const icons = {
    success: <CheckCircle size={20} className="text-accent-green" />,
    error: <XCircle size={20} className="text-accent-red" />,
    warning: <AlertCircle size={20} className="text-accent-yellow" />,
    info: <AlertCircle size={20} className="text-primary" />,
  };

  const bgColors = {
    success: 'bg-accent-green/10 border-accent-green/30',
    error: 'bg-accent-red/10 border-accent-red/30',
    warning: 'bg-accent-yellow/10 border-accent-yellow/30',
    info: 'bg-primary/10 border-primary/30',
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -50, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -20, x: '-50%' }}
          className={`fixed top-20 left-1/2 z-[200] ${bgColors[type]} border-2 rounded-xl px-4 py-3 shadow-glow flex items-center gap-3 min-w-[300px] max-w-[90vw]`}
        >
          {icons[type]}
          <p className="flex-1 font-bold text-sm text-primary">{message}</p>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X size={16} className="text-primary" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;

