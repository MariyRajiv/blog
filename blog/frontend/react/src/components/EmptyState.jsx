import { motion } from 'framer-motion';
import { FileX } from 'lucide-react';

export default function EmptyState({
  title = 'No data found',
  description = 'There is nothing to display here yet.',
  icon: Icon = FileX,
  action,
  actionLabel
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="p-4 rounded-2xl bg-dark-800/50 border border-dark-700/50 mb-6">
        <Icon className="w-12 h-12 text-dark-500" />
      </div>
      <h3 className="text-xl font-semibold text-white mb-2">{title}</h3>
      <p className="text-dark-400 max-w-md mb-6">{description}</p>
      {action && actionLabel && (
        <button onClick={action} className="btn-primary">
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
