import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useCategory } from '../hooks/useCategory';
import VerseCard from '../components/VerseCard';

export default function CategoryPage() {
  const { categoryName } = useParams<{ categoryName: string }>();
  const navigate = useNavigate();
  const decodedName = decodeURIComponent(categoryName || '');
  const { category, loading } = useCategory(decodedName);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading category...</p>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Category not found</h1>
          <button
            onClick={() => navigate('/')}
            className="text-amber-600 hover:text-amber-700 font-semibold"
          >
            Return home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-700 hover:text-amber-600 mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Back to Home</span>
        </motion.button>

        {/* Category Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="text-6xl mb-4">{category.icon}</div>
          <h1 className="text-4xl md:text-5xl font-serif text-gray-800 mb-4">
            {category.name}
          </h1>
          <p className="text-lg text-amber-600 font-medium mb-6">{category.tagline}</p>
          <p className="text-gray-700 text-lg max-w-3xl mx-auto leading-relaxed">
            {category.description}
          </p>
        </motion.div>

        {/* Verses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {category.verses.map((verse, index) => (
            <VerseCard
              key={`${verse.reference}-${index}`}
              verse={verse}
              category={category.name}
              index={index}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

