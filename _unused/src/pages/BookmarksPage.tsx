import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useBookmarks } from '../hooks/useBookmarks';
import VerseCard from '../components/VerseCard';

export default function BookmarksPage() {
  const { bookmarks } = useBookmarks();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <Heart className="w-10 h-10 text-rose-500 fill-current" />
            <h1 className="text-4xl md:text-5xl font-serif text-gray-800">
              Your Light Collection
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            Verses that have spoken to your heart
          </p>
        </motion.div>

        {bookmarks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 text-center shadow-lg"
          >
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-serif text-gray-700 mb-3">
              No bookmarks yet
            </h2>
            <p className="text-gray-600 mb-6">
              Start saving verses that speak to your heart. They'll appear here for easy access.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bookmarks.map((bookmark, index) => (
              <VerseCard
                key={`${bookmark.reference}-${bookmark.category}-${index}`}
                verse={bookmark}
                category={bookmark.category}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

