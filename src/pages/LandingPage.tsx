import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Shield } from 'lucide-react';
import { useLandingContent } from '../hooks/useLandingContent';

export default function LandingPage() {
  const { content, loading } = useLandingContent();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-amber-400/20 via-orange-300/20 to-blue-300/20"
            animate={{
              backgroundPosition: ['0% 0%', '100% 100%'],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              repeatType: 'reverse'
            }}
            style={{
              backgroundSize: '200% 200%'
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <motion.div
              className="inline-block mb-6"
              animate={{
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatDelay: 2
              }}
            >
              <Sparkles className="w-16 h-16 text-amber-500" />
            </motion.div>

            <motion.h1
              className="text-5xl md:text-7xl font-bold mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
            >
              <span className="bg-gradient-to-r from-amber-600 via-orange-500 to-amber-600 bg-clip-text text-transparent">
                {content?.title || 'Light & Refuge'}
              </span>
            </motion.h1>

            <motion.p
              className="text-xl md:text-2xl text-gray-700 mb-8 font-light leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              {content?.subtitle || 'Finding hope, comfort, and spiritual strength through God\'s Word'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              <Link
                to="/content"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-lg hover:shadow-lg transition-all transform hover:scale-105"
              >
                Explore Scriptures
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl md:text-5xl font-serif text-gray-800 mb-6">
              Our Mission
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
              {content?.mission ? (
                <div dangerouslySetInnerHTML={{ __html: content.mission.replace(/\n/g, '<br />') }} />
              ) : (
                <p>
                  Light & Refuge exists to remind people that God is present, faithful, and already working in their lives—especially during times of depression, anxiety, loneliness, and uncertainty.
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Meaning Section - Light & Refuge */}
      <section className="py-20 px-4 bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="grid md:grid-cols-2 gap-12"
          >
            {/* Light */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-3xl font-serif text-gray-800">Light</h3>
              </div>
              <div className="prose prose-lg max-w-none text-gray-700">
                {content?.lightMeaning ? (
                  <div dangerouslySetInnerHTML={{ __html: content.lightMeaning.replace(/\n/g, '<br />') }} />
                ) : (
                  <p>
                    In Scripture, light represents God's presence, truth, and hope. Even in our darkest moments, God's light breaks through, guiding us and reminding us that darkness cannot overcome the light of His love and promises.
                  </p>
                )}
              </div>
            </div>

            {/* Refuge */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 shadow-lg">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-3xl font-serif text-gray-800">Refuge</h3>
              </div>
              <div className="prose prose-lg max-w-none text-gray-700">
                {content?.refugeMeaning ? (
                  <div dangerouslySetInnerHTML={{ __html: content.refugeMeaning.replace(/\n/g, '<br />') }} />
                ) : (
                  <p>
                    God is our refuge—a safe place where we can find shelter, protection, and peace. When life feels overwhelming, we can run to Him and find rest, knowing He is our stronghold and ever-present help in trouble.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 px-4 bg-gradient-to-r from-amber-100 to-orange-100">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-serif text-gray-800 mb-6">
              Find Your Light Today
            </h2>
            <p className="text-xl text-gray-700 mb-8">
              {content?.ctaText || 'Explore scriptures organized by your emotional and spiritual needs. Find comfort, hope, and strength in God\'s Word.'}
            </p>
            <Link
              to="/content"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl font-semibold text-lg hover:shadow-lg transition-all transform hover:scale-105"
            >
              Browse Categories
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

