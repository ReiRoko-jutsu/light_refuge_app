import { useState, useEffect } from 'react';

export interface LandingContent {
  id?: string;
  title: string;
  subtitle: string;
  mission: string;
  lightMeaning: string;
  refugeMeaning: string;
  ctaText: string;
  isActive: boolean;
}

const defaultContent: LandingContent = {
  title: 'Light & Refuge',
  subtitle: 'Finding hope, comfort, and spiritual strength through God\'s Word',
  mission: 'Light & Refuge exists to remind people that God is present, faithful, and already working in their lives—especially during times of depression, anxiety, loneliness, and uncertainty.',
  lightMeaning: 'In Scripture, light represents God\'s presence, truth, and hope. Even in our darkest moments, God\'s light breaks through, guiding us and reminding us that darkness cannot overcome the light of His love and promises.',
  refugeMeaning: 'God is our refuge—a safe place where we can find shelter, protection, and peace. When life feels overwhelming, we can run to Him and find rest, knowing He is our stronghold and ever-present help in trouble.',
  ctaText: 'Explore scriptures organized by your emotional and spiritual needs. Find comfort, hope, and strength in God\'s Word.',
  isActive: true,
};

export function useLandingContent() {
  const [content, setContent] = useState<LandingContent>(defaultContent);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Use static default content (can be overridden from localStorage if needed)
    try {
      const stored = localStorage.getItem('landingContent');
      if (stored) {
        const parsed = JSON.parse(stored);
        setContent({ ...defaultContent, ...parsed });
      } else {
        setContent(defaultContent);
      }
    } catch (error) {
      console.warn('Error loading landing content, using default:', error);
      setContent(defaultContent);
    } finally {
      setLoading(false);
    }
  }, []);

  return { content, loading };
}

