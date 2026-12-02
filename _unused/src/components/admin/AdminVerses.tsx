import { motion } from 'framer-motion';
import { Info } from 'lucide-react';

export default function AdminVerses() {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4"
      >
        <Info className="w-12 h-12 text-amber-600" />
        <div>
          <h3 className="text-xl font-serif text-gray-800 mb-2">Verses Management</h3>
          <p className="text-gray-600 mb-4">
            Verses are managed using static data in <code className="bg-gray-100 px-2 py-1 rounded">lib/data.ts</code>
          </p>
          <p className="text-sm text-gray-500">
            To modify verses, edit the <code className="bg-gray-100 px-2 py-1 rounded">verses</code> arrays within each category in the data file.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
