import { motion } from 'framer-motion';
import { Heart, Share2 } from 'lucide-react';
import { Verse } from '../../lib/data';
import { useBookmarks } from '../hooks/useBookmarks';

interface VerseCardProps {
  verse: Verse;
  category: string;
  index: number;
}

export default function VerseCard({ verse, category, index }: VerseCardProps) {
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const bookmarked = isBookmarked(verse, category);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: verse.reference,
          text: verse.text,
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`${verse.text}\n—${verse.reference}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -4 }}
      className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-lg hover:shadow-xl transition-all border-l-4 border-amber-400"
    >
      <p className="text-xl md:text-2xl font-serif text-gray-800 leading-relaxed mb-4 italic">
        {verse.text}
      </p>
      <p className="text-lg text-amber-600 font-semibold mb-6">{verse.reference}</p>

      <div className="flex gap-3">
        <motion.button
          onClick={() => toggleBookmark(verse, category)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            bookmarked
              ? 'bg-rose-100 text-rose-600 border-2 border-rose-300'
              : 'bg-gray-100 text-gray-700 border-2 border-gray-200 hover:border-amber-300'
          }`}
        >
          <motion.div
            animate={bookmarked ? { scale: [1, 1.2, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <Heart className={`w-5 h-5 ${bookmarked ? 'fill-current' : ''}`} />
          </motion.div>
          {bookmarked ? 'Saved' : 'Save'}
        </motion.button>

        <motion.button
          onClick={handleShare}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium bg-gray-100 text-gray-700 border-2 border-gray-200 hover:border-amber-300 transition-all"
        >
          <Share2 className="w-5 h-5" />
          Share
        </motion.button>
      </div>
    </motion.div>
  );
}

