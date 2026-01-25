import { motion } from 'framer-motion';
import { Category } from '../../lib/data';

interface CategoryCardProps {
  category: Category;
  index?: number;
  onClick?: () => void;
}

export default function CategoryCard({ category, index = 0, onClick }: CategoryCardProps) {
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className="group cursor-pointer"
    >
      <div className="relative h-full bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 overflow-hidden">
        {/* Gradient Background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

        {/* Icon */}
        <motion.div
          className="text-5xl mb-4 relative z-10"
          whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
          transition={{ duration: 0.5 }}
        >
          {category.icon}
        </motion.div>

        {/* Content */}
        <div className="relative z-10">
          <h3 className="text-2xl font-serif text-gray-800 mb-2 group-hover:text-amber-700 transition-colors">
            {category.name}
          </h3>
          <p className="text-sm text-amber-600 font-medium mb-3">{category.tagline}</p>
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-3">
            {category.description}
          </p>
        </div>

        {/* Hover Effect */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-orange-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
      </div>
    </motion.div>
  );
}

