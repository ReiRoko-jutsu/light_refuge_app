import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Save, Eye, Plus, Trash2 } from 'lucide-react';
import {
  useLandingContent, LandingContent, LandingFeature, LandingStep,
  defaultLandingContent, ICON_OPTIONS, COLOR_OPTIONS,
} from '../../hooks/useLandingContent';
import { api } from '../../api';

const input = 'w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500';
const card = 'bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200';

type TextKey = {
  [K in keyof LandingContent]-?: LandingContent[K] extends string ? K : never;
}[keyof LandingContent];

export default function AdminLandingContent() {
  const { content: currentContent, loading: contentLoading } = useLandingContent();
  const [formData, setFormData] = useState<LandingContent>(defaultLandingContent);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (currentContent) setFormData(currentContent);
  }, [currentContent]);

  const set = <K extends keyof LandingContent>(key: K, value: LandingContent[K]) =>
    setFormData((f) => ({ ...f, [key]: value }));

  const field = (key: TextKey, label: string, opts: { rows?: number; hint?: string } = {}) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      {opts.rows ? (
        <textarea value={formData[key]} onChange={(e) => set(key, e.target.value)} rows={opts.rows} className={input} />
      ) : (
        <input type="text" value={formData[key]} onChange={(e) => set(key, e.target.value)} className={input} />
      )}
      {opts.hint && <p className="text-xs text-gray-500 mt-1">{opts.hint}</p>}
    </div>
  );

  const updateFeature = (i: number, patch: Partial<LandingFeature>) =>
    set('features', formData.features.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const updateStep = (i: number, patch: Partial<LandingStep>) =>
    set('steps', formData.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const saved = await api.updateLanding(formData);
      setFormData({ ...defaultLandingContent, ...saved });
      try { localStorage.removeItem('lr:landing'); } catch { /* ignore */ }
      setMessage({ type: 'success', text: 'Saved. The landing page is updated for everyone.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to save content' });
    } finally {
      setSaving(false);
    }
  };

  if (contentLoading) return <p className="text-gray-600">Loading...</p>;

  return (
    <div>
      <div className="flex justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-2xl font-serif text-gray-800">Landing Page Content</h2>
          <p className="text-sm text-gray-600 mt-1">Every piece of text on the home page is edited here. No code changes needed.</p>
        </div>
        <a
          href="/#/"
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
            message.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-rose-50 border border-rose-200 text-rose-700'
          }`}
        >
          {message.text}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className={card}>
          <h3 className="text-xl font-serif text-gray-800 mb-4">Hero</h3>
          <div className="space-y-4">
            {field('title', 'Site name')}
            {field('heroHeading', 'Main heading')}
            {field('subtitle', 'Subtitle')}
            {field('heroButton', 'Button text')}
          </div>
        </div>

        <div className={card}>
          <h3 className="text-xl font-serif text-gray-800 mb-4">Intro, Mission, Light & Refuge</h3>
          <div className="space-y-4">
            {field('introTitle', 'Intro title')}
            {field('introBody', 'Intro text', { rows: 3 })}
            {field('mission', 'Mission statement', { rows: 3 })}
            <div className="grid md:grid-cols-2 gap-4">
              {field('lightMeaning', 'Light: meaning', { rows: 6 })}
              {field('refugeMeaning', 'Refuge: meaning', { rows: 6 })}
            </div>
            {field('ctaText', 'Call to action text', { rows: 2 })}
          </div>
        </div>

        <div className={card}>
          <h3 className="text-xl font-serif text-gray-800 mb-4">Features</h3>
          <div className="space-y-4">
            {field('featuresTitle', 'Section title')}
            {field('featuresSubtitle', 'Section subtitle')}
            {formData.features.map((f, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex gap-3">
                  <select value={f.icon} onChange={(e) => updateFeature(i, { icon: e.target.value })} className={input}>
                    {ICON_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <select value={f.color} onChange={(e) => updateFeature(i, { color: e.target.value })} className={input}>
                    {Object.keys(COLOR_OPTIONS).map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <button type="button" aria-label="Remove feature" onClick={() => set('features', formData.features.filter((_, j) => j !== i))} className="px-3 text-rose-600 hover:bg-rose-50 rounded-lg">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <input value={f.title} onChange={(e) => updateFeature(i, { title: e.target.value })} className={input} placeholder="Title" />
                <textarea value={f.description} onChange={(e) => updateFeature(i, { description: e.target.value })} rows={2} className={input} placeholder="Description" />
              </div>
            ))}
            <button type="button" onClick={() => set('features', [...formData.features, { icon: 'Sparkles', title: '', description: '', color: 'amber' }])} className="flex items-center gap-2 text-amber-700 font-medium">
              <Plus className="w-4 h-4" /> Add feature
            </button>
          </div>
        </div>

        <div className={card}>
          <h3 className="text-xl font-serif text-gray-800 mb-4">How It Works</h3>
          <div className="space-y-4">
            {field('stepsTitle', 'Section title')}
            {field('stepsSubtitle', 'Section subtitle')}
            {formData.steps.map((s, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3">
                <div className="flex gap-3">
                  <input value={s.title} onChange={(e) => updateStep(i, { title: e.target.value })} className={input} placeholder={`Step ${i + 1} title`} />
                  <button type="button" aria-label="Remove step" onClick={() => set('steps', formData.steps.filter((_, j) => j !== i))} className="px-3 text-rose-600 hover:bg-rose-50 rounded-lg">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                <textarea value={s.description} onChange={(e) => updateStep(i, { description: e.target.value })} rows={2} className={input} placeholder="Description" />
              </div>
            ))}
            <button type="button" onClick={() => set('steps', [...formData.steps, { title: '', description: '' }])} className="flex items-center gap-2 text-amber-700 font-medium">
              <Plus className="w-4 h-4" /> Add step
            </button>
          </div>
        </div>

        <div className={card}>
          <h3 className="text-xl font-serif text-gray-800 mb-4">Bible section</h3>
          <div className="space-y-4">
            {field('bibleTitle', 'Title')}
            {field('bibleBody', 'Text', { rows: 3 })}
            <div className="grid md:grid-cols-2 gap-4">
              {field('bibleOnlineLabel', 'Online button label')}
              {field('bibleOfflineLabel', 'Offline label', { hint: 'Change this to "Download for offline" once downloads are ready.' })}
            </div>
          </div>
        </div>

        <div className={card}>
          <h3 className="text-xl font-serif text-gray-800 mb-4">Featured verse, quote & stats</h3>
          <div className="space-y-4">
            {field('storiesTitle', 'Stories section title')}
            {field('storiesSubtitle', 'Stories section subtitle')}
            {field('featuredTitle', 'Featured verse title')}
            {field('featuredSubtitle', 'Featured verse subtitle')}
            {field('quoteText', 'Quote', { rows: 3 })}
            {field('quoteReference', 'Quote reference')}
            {field('statsTitle', 'Stats title')}
            {field('statsSubtitle', 'Stats subtitle')}
            {field('footerText', 'Footer line (optional)')}
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <motion.button
            type="submit"
            disabled={saving}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full sm:w-auto justify-center flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-5 h-5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </motion.button>
        </div>
      </form>
    </div>
  );
}
