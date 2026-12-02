import { useState, useEffect } from 'react';
import { api } from '../api';

export interface LandingFeature { icon: string; title: string; description: string; color: string }
export interface LandingStep { title: string; description: string }

export interface LandingContent {
  id?: string;
  title: string;
  subtitle: string;
  mission: string;
  lightMeaning: string;
  refugeMeaning: string;
  ctaText: string;
  isActive: boolean;

  // Everything below is optional on the server and editable from Admin > Landing Page.
  heroHeading: string;
  heroButton: string;
  introTitle: string;
  introBody: string;
  featuresTitle: string;
  featuresSubtitle: string;
  features: LandingFeature[];
  stepsTitle: string;
  stepsSubtitle: string;
  steps: LandingStep[];
  bibleTitle: string;
  bibleBody: string;
  bibleOnlineLabel: string;
  bibleOfflineLabel: string;
  storiesTitle: string;
  storiesSubtitle: string;
  featuredTitle: string;
  featuredSubtitle: string;
  quoteText: string;
  quoteReference: string;
  statsTitle: string;
  statsSubtitle: string;
  footerText: string;
}

export const ICON_OPTIONS = ['Sparkles', 'Lightbulb', 'BookOpenCheck', 'Save', 'BookOpen', 'Heart', 'Download', 'Shield'] as const;
export const COLOR_OPTIONS: Record<string, string> = {
  amber: 'from-amber-400 to-orange-500',
  blue: 'from-blue-400 to-cyan-500',
  green: 'from-green-400 to-emerald-500',
  rose: 'from-rose-400 to-pink-500',
  purple: 'from-purple-400 to-indigo-500',
};

export const defaultLandingContent: LandingContent = {
  title: 'Light & Refuge',
  subtitle: "Finding hope, comfort, and spiritual strength through God's Word",
  mission: 'Light & Refuge exists to remind people that God is present, faithful, and already working in their lives—especially during times of depression, anxiety, loneliness, and uncertainty.',
  lightMeaning: "In Scripture, light represents God's presence, truth, and hope. Even in our darkest moments, God's light breaks through, guiding us and reminding us that darkness cannot overcome the light of His love and promises.",
  refugeMeaning: 'God is our refuge—a safe place where we can find shelter, protection, and peace. When life feels overwhelming, we can run to Him and find rest, knowing He is our stronghold and ever-present help in trouble.',
  ctaText: "Explore scriptures organized by your emotional and spiritual needs. Find comfort, hope, and strength in God's Word.",
  isActive: true,

  heroHeading: 'Discover Peace, Guidance, and Strength Through Scripture',
  heroButton: 'Find Your Verse Today',
  introTitle: 'Why Light & Refuge',
  introBody: 'Scripture speaks to every season of life. Here you can find verses for the exact moment you are in, read them with a short reflection, and carry them with you through the day.',
  featuresTitle: 'Everything for Your Journey',
  featuresSubtitle: 'Simple tools to deepen your faith and find daily inspiration',
  features: [
    { icon: 'Sparkles', title: 'Daily Verse', description: 'A new verse each day with a meaningful reflection to guide your spiritual journey.', color: 'amber' },
    { icon: 'Lightbulb', title: 'Thoughtful Reflections', description: "Short reflections and prompts that help you understand and apply God's Word to your life.", color: 'blue' },
    { icon: 'BookOpenCheck', title: 'Verses by Need', description: 'Browse scripture organized by what you are going through: anxiety, loneliness, hope, strength and more.', color: 'green' },
    { icon: 'Save', title: 'Save Favorites', description: 'Bookmark the verses that speak to your heart and build your own collection.', color: 'rose' },
  ],
  stepsTitle: 'How It Works',
  stepsSubtitle: 'Start in three simple steps',
  steps: [
    { title: 'Search or Discover Verses', description: 'Browse by category or search for verses that address your specific needs and emotions.' },
    { title: 'Read the Reflection', description: 'Gain deeper understanding with a reflection that helps you apply Scripture to your life.' },
    { title: 'Save Your Favorites', description: 'Bookmark verses and come back to them whenever you need encouragement.' },
  ],
  bibleTitle: 'The Bible, Online and Offline',
  bibleBody: 'Read scripture online today. Full Bible reading with downloads for offline use is on the way, so you can keep God’s Word with you even without a connection.',
  bibleOnlineLabel: 'Read online',
  bibleOfflineLabel: 'Offline download: coming soon',
  storiesTitle: 'Stories of Faith',
  storiesSubtitle: 'Learn from David, Solomon, Jesus and more, with the Scripture behind each story',
  featuredTitle: "Today's Featured Verse",
  featuredSubtitle: 'Your daily source of hope and encouragement',
  quoteText: 'The Lord is my light and my salvation—whom shall I fear? The Lord is the stronghold of my life—of whom shall I be afraid?',
  quoteReference: 'Psalm 27:1',
  statsTitle: 'Explore the Collection',
  statsSubtitle: 'Verses organized by your spiritual and emotional needs',
  footerText: '',
};

const CACHE_KEY = 'lr:landing';

function readCache(): Partial<LandingContent> {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch { return {}; }
}

export function useLandingContent() {
  // Render the last saved copy (or defaults) immediately; swap in fresh content when it arrives.
  const [content, setContent] = useState<LandingContent>(() => ({ ...defaultLandingContent, ...readCache() }));
  const [loading, setLoading] = useState(true);

  const reload = async () => {
    try {
      const data = await api.landing();
      setContent({ ...defaultLandingContent, ...data });
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch { /* private mode */ }
    } catch {
      /* offline: keep cached copy / defaults */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { reload(); }, []);

  return { content, loading, reload, setContent };
}
