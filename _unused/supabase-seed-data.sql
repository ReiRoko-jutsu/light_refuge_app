-- ============================================
-- Light & Refuge - Seed Initial Data (Optional)
-- ============================================
-- This script adds sample categories and verses
-- Run this AFTER running supabase-setup.sql
-- You can also add content through the admin dashboard instead

-- Insert sample categories
INSERT INTO categories (title, description, icon, tagline, color, is_active) VALUES
('Hope in Dark Times', 'When you feel overwhelmed by darkness, these verses remind you that light always exists and hope is never lost. God''s promises shine brightest in our darkest moments.', '🕊️', 'When everything feels impossible', 'from-amber-400 to-orange-500', true),
('God''s Presence & Refuge', 'In times of fear and uncertainty, remember that God is your safe place. He is always present, always protecting, always providing refuge for your soul.', '🛡️', 'You are never alone', 'from-blue-400 to-cyan-500', true),
('Strength During Depression', 'When depression weighs heavy on your heart, these words offer comfort and remind you that you are not alone. God understands your pain and offers strength for each day.', '💪', 'When you can''t go on', 'from-purple-400 to-pink-500', true),
('Peace Over Anxiety', 'When worry and anxiety overwhelm you, these scriptures invite you to release your fears into God''s care. Find peace in knowing He holds your future.', '🌿', 'Calm for your restless heart', 'from-green-400 to-emerald-500', true),
('Faith When Lost', 'When you feel directionless or uncertain about your path, these verses remind you that God guides your steps. Trust in His plan, even when you cannot see the way forward.', '🧭', 'Finding your way back', 'from-indigo-400 to-blue-500', true),
('Comfort in Grief', 'In moments of loss and sorrow, God''s Word offers gentle comfort. He understands your pain and promises to be near you, bringing healing in His time.', '🤍', 'Healing for broken hearts', 'from-rose-300 to-pink-400', true),
('Daily Encouragement', 'For everyday moments when you need a reminder of God''s love and purpose for your life. These verses offer daily encouragement and strength.', '☀️', 'Light for ordinary moments', 'from-yellow-300 to-amber-400', true),
('Prayer & Surrender', 'When you need to release control and trust in God''s perfect plan. These verses guide you toward surrender, prayer, and finding peace in letting go.', '🙏', 'Letting go, trusting Him', 'from-violet-400 to-purple-500', true)
ON CONFLICT DO NOTHING;

-- Insert sample verses for "Hope in Dark Times"
INSERT INTO verses (category_id, verse_text, reference, reflection)
SELECT 
  c.id,
  'The Lord is my light and my salvation—whom shall I fear? The Lord is the stronghold of my life—of whom shall I be afraid?',
  'Psalm 27:1',
  'Take a moment to breathe. How does this verse speak to your heart today?'
FROM categories c
WHERE c.title = 'Hope in Dark Times'
LIMIT 1;

INSERT INTO verses (category_id, verse_text, reference)
SELECT 
  c.id,
  'For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.',
  'Jeremiah 29:11'
FROM categories c
WHERE c.title = 'Hope in Dark Times'
LIMIT 1;

INSERT INTO verses (category_id, verse_text, reference)
SELECT 
  c.id,
  'Weeping may stay for the night, but rejoicing comes in the morning.',
  'Psalm 30:5'
FROM categories c
WHERE c.title = 'Hope in Dark Times'
LIMIT 1;

-- Insert sample verses for "God''s Presence & Refuge"
INSERT INTO verses (category_id, verse_text, reference)
SELECT 
  c.id,
  'God is our refuge and strength, an ever-present help in trouble.',
  'Psalm 46:1'
FROM categories c
WHERE c.title = 'God''s Presence & Refuge'
LIMIT 1;

INSERT INTO verses (category_id, verse_text, reference)
SELECT 
  c.id,
  'The Lord is near to the brokenhearted and saves the crushed in spirit.',
  'Psalm 34:18'
FROM categories c
WHERE c.title = 'God''s Presence & Refuge'
LIMIT 1;

-- Insert sample verses for "Peace Over Anxiety"
INSERT INTO verses (category_id, verse_text, reference)
SELECT 
  c.id,
  'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.',
  'Philippians 4:6-7'
FROM categories c
WHERE c.title = 'Peace Over Anxiety'
LIMIT 1;

-- Note: You can add more verses through the admin dashboard after setup!

