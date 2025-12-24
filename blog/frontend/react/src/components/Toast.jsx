import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

const colors = {
  success: 'border-green-500/30 bg-green-500/10',
  error: 'border-red-500/30 bg-red-500/10',
  info: 'border-blue-500/30 bg-blue-500/10',
};

const iconColors = {
  success: 'text-green-400',
  error: 'text-red-400',
  info: 'text-blue-400',
};

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const Icon = icons[toast.type] || Info;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20, x: '-50%' }}
        animate={{ opacity: 1, y: 0, x: '-50%' }}
        exit={{ opacity: 0, y: -20 }}
        className="fixed top-6 left-1/2 z-[100]"
      >
        <div
          className={`flex items-center gap-3 px-6 py-4 rounded-xl border ${colors[toast.type]} backdrop-blur-lg shadow-xl`}
        >
          <Icon className={`w-5 h-5 ${iconColors[toast.type]}`} />
          <p className="text-white font-medium">{toast.message}</p>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-dark-700/50 transition-colors ml-2"
          >
            <X className="w-4 h-4 text-dark-400" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Toast Hook
import { useState, useCallback } from 'react';

export function useToast() {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return { toast, showToast, hideToast };
}
