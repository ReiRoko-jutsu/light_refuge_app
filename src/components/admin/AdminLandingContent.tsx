import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Eye } from 'lucide-react';
import { useLandingContent, LandingContent } from '../../hooks/useLandingContent';

export default function AdminLandingContent() {
  const { content: currentContent, loading: contentLoading } = useLandingContent();
  const [formData, setFormData] = useState<LandingContent>({
    title: '',
    subtitle: '',
    mission: '',
    lightMeaning: '',
    refugeMeaning: '',
    ctaText: '',
    isActive: true,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (currentContent) {
      setFormData(currentContent);
    }
  }, [currentContent]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      // Save to localStorage instead of Supabase
      localStorage.setItem('landingContent', JSON.stringify({
        title: formData.title,
        subtitle: formData.subtitle,
        mission: formData.mission,
        lightMeaning: formData.lightMeaning,
        refugeMeaning: formData.refugeMeaning,
        ctaText: formData.ctaText,
        isActive: formData.isActive,
      }));

      setMessage({ type: 'success', text: 'Landing page content saved successfully!' });
      
      // Reload page to see changes
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save content' });
    } finally {
      setSaving(false);
    }
  };

  if (contentLoading) {
    return <p className="text-gray-600">Loading...</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-serif text-gray-800">Landing Page Content</h2>
          <p className="text-sm text-gray-600 mt-1">Manage the mission, meaning, and messaging on your landing page</p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <Eye className="w-5 h-5" />
          <span>Preview</span>
        </a>
      </div>

      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mb-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-rose-50 border border-rose-200 text-rose-700'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Hero Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-serif text-gray-800 mb-4">Hero Section</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                placeholder="Light & Refuge"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subtitle</label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                placeholder="Finding hope, comfort, and spiritual strength..."
              />
            </div>
          </div>
        </div>

        {/* Mission Section */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-serif text-gray-800 mb-4">Mission Statement</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mission Text</label>
            <textarea
              value={formData.mission}
              onChange={(e) => setFormData({ ...formData, mission: e.target.value })}
              required
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              placeholder="Describe the mission of Light & Refuge..."
            />
          </div>
        </div>

        {/* Meaning Sections */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
            <h3 className="text-xl font-serif text-gray-800 mb-4">Light - Meaning</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Explanation</label>
              <textarea
                value={formData.lightMeaning}
                onChange={(e) => setFormData({ ...formData, lightMeaning: e.target.value })}
                required
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                placeholder="Explain the biblical meaning of Light..."
              />
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
            <h3 className="text-xl font-serif text-gray-800 mb-4">Refuge - Meaning</h3>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Explanation</label>
              <textarea
                value={formData.refugeMeaning}
                onChange={(e) => setFormData({ ...formData, refugeMeaning: e.target.value })}
                required
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
                placeholder="Explain the biblical meaning of Refuge..."
              />
            </div>
          </div>
        </div>

        {/* Call to Action */}
        <div className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-serif text-gray-800 mb-4">Call to Action</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">CTA Text</label>
            <textarea
              value={formData.ctaText}
              onChange={(e) => setFormData({ ...formData, ctaText: e.target.value })}
              required
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500"
              placeholder="Encouraging text to guide users to explore content..."
            />
          </div>
        </div>

        {/* Active Toggle */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
          />
          <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
            Active (visible on landing page)
          </label>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4 pt-4">
          <motion.button
            type="submit"
            disabled={saving}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </motion.button>
        </div>
      </form>
    </div>
  );
}

