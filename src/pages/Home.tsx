import { motion } from 'framer-motion';
import Hero from '../components/Hero';
import TodaysLight from '../components/TodaysLight';
import CategoryCard from '../components/CategoryCard';
import { useCategories } from '../hooks/useCategories';

export default function Home() {
  const { categories, loading } = useCategories();

  return (
    <div className="min-h-screen">
      <Hero />

      <TodaysLight />

      {/* Categories Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-transparent to-amber-50/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-serif text-gray-800 mb-4">
              Find Comfort by Category
            </h2>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Explore scriptures organized by your emotional and spiritual needs
            </p>
          </motion.div>

          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading categories...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {categories.map((category, index) => (
                <CategoryCard key={category.name} category={category} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gentle Reminder Banner */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        className="py-16 px-4 bg-gradient-to-r from-amber-100 to-orange-100"
      >
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-2xl md:text-3xl font-serif text-gray-800 leading-relaxed">
            Light still exists, even in darkness.
            <br />
            <span className="text-amber-700">God is with you always.</span>
          </p>
        </div>
      </motion.section>
    </div>
  );
}
