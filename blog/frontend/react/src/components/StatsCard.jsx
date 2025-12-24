import { motion } from 'framer-motion';

export default function StatsCard({ title, value, icon: Icon, gradient, delay = 0 }) {
  const gradients = {
    blue: 'from-blue-500 to-cyan-500',
    purple: 'from-purple-500 to-pink-500',
    green: 'from-green-500 to-emerald-500',
    orange: 'from-orange-500 to-amber-500',
  };

  const shadowColors = {
    blue: 'shadow-blue-500/25',
    purple: 'shadow-purple-500/25',
    green: 'shadow-green-500/25',
    orange: 'shadow-orange-500/25',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="relative group"
    >
      <div className="glass rounded-2xl p-6 card-hover">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-dark-400 text-sm mb-1">{title}</p>
            <p className="text-4xl font-bold text-white">{value}</p>
          </div>
          <div
            className={`p-3 rounded-xl bg-gradient-to-br ${gradients[gradient]} shadow-lg ${shadowColors[gradient]}`}
          >
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>

        {/* Decorative gradient line */}
        <div className="mt-4 h-1 rounded-full overflow-hidden bg-dark-700">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ delay: delay + 0.3, duration: 0.8, ease: 'easeOut' }}
            className={`h-full bg-gradient-to-r ${gradients[gradient]}`}
          />
        </div>
      </div>
    </motion.div>
  );
}
