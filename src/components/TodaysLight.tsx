import { motion } from 'framer-motion';
import { RefreshCw, Heart } from 'lucide-react';
import { useState, useEffect } from 'react';
import { reflectionPrompts } from '../../lib/data';
import { useBookmarks } from '../hooks/useBookmarks';
import { useScripture, VerseWithCategory } from '../context/ScriptureContext';

export default function TodaysLight() {
  const { todayVerse, randomVerse } = useScripture();
  const [picked, setPicked] = useState<VerseWithCategory | null>(null);
  const verse = picked ?? todayVerse;
  const [reflection, setReflection] = useState('');
  const { isBookmarked, toggleBookmark } = useBookmarks();

  useEffect(() => {
    setReflection(reflectionPrompts[Math.floor(Math.random() * reflectionPrompts.length)]);
  }, [verse?.text]);

  if (!verse) return null;

  const handleNewVerse = () => {
    setPicked(randomVerse(verse));
  };

  const bookmarked = isBookmarked(verse, verse.category);

  return (
    <section className="py-12 sm:py-20 px-0 sm:px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-gray-800 mb-4">
            Today's Light
          </h2>
          <p className="text-gray-600 text-lg">Your daily verse of hope and encouragement</p>
        </motion.div>

        <motion.div
          key={verse.text}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative"
        >
          {/* Spotlight Effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-amber-200/30 via-orange-200/20 to-transparent blur-3xl -z-10" />

          {/* Verse Card */}
          <div className="relative bg-white/80 backdrop-blur-sm rounded-3xl p-6 sm:p-8 md:p-12 shadow-2xl border border-amber-100">
            {/* Decorative Quotation Marks */}
            <div className="absolute top-4 left-4 text-6xl text-amber-200/50 font-serif leading-none">
              "
            </div>
            <div className="absolute bottom-4 right-4 text-6xl text-amber-200/50 font-serif leading-none rotate-180">
              "
            </div>

            <motion.p
              className="text-xl sm:text-2xl md:text-3xl font-serif text-gray-800 leading-relaxed mb-6 relative z-10 italic"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {verse.text}
            </motion.p>

            <motion.p
              className="text-lg text-amber-600 font-semibold mb-8 relative z-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {verse.reference}
            </motion.p>

            {/* Reflection Prompt */}
            {reflection && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-amber-50/50 rounded-xl p-6 mb-6 border border-amber-100 relative z-10"
              >
                <p className="text-gray-700 italic">{reflection}</p>
              </motion.div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-4 justify-center relative z-10">
              <motion.button
                onClick={handleNewVerse}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-shadow"
              >
                <RefreshCw className="w-5 h-5" />
                New Verse
              </motion.button>

              <motion.button
                onClick={() => toggleBookmark(verse, verse.category)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all ${
                  bookmarked
                    ? 'bg-rose-500 text-white'
                    : 'bg-white text-gray-700 border-2 border-gray-300'
                }`}
              >
                <Heart className={`w-5 h-5 ${bookmarked ? 'fill-current' : ''}`} />
                {bookmarked ? 'Bookmarked' : 'Bookmark'}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Gentle Reminder */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-12 text-center"
        >
          <div className="inline-block bg-gradient-to-r from-amber-100 to-orange-100 rounded-full px-6 py-3">
            <p className="text-gray-700 font-medium">
              💙 You are not alone. God is your refuge and strength.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

