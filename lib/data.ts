export interface Verse {
  text: string;
  reference: string;
}

export interface Category {
  name: string;
  icon: string;
  tagline: string;
  description: string;
  color: string;
  verses: Verse[];
}

export const categories: Category[] = [
  {
    name: "Hope in Dark Times",
    icon: "🕊️",
    tagline: "When everything feels impossible",
    description: "When you feel overwhelmed by darkness, these verses remind you that light always exists and hope is never lost. God's promises shine brightest in our darkest moments.",
    color: "from-amber-400 to-orange-500",
    verses: [
      {
        text: "The Lord is my light and my salvation—whom shall I fear? The Lord is the stronghold of my life—of whom shall I be afraid?",
        reference: "Psalm 27:1"
      },
      {
        text: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
        reference: "Jeremiah 29:11"
      },
      {
        text: "Weeping may stay for the night, but rejoicing comes in the morning.",
        reference: "Psalm 30:5"
      },
      {
        text: "I have told you these things, so that in me you may have peace. In this world you will have trouble. But take heart! I have overcome the world.",
        reference: "John 16:33"
      },
      {
        text: "The light shines in the darkness, and the darkness has not overcome it.",
        reference: "John 1:5"
      },
      {
        text: "Why, my soul, are you downcast? Why so disturbed within me? Put your hope in God, for I will yet praise him, my Savior and my God.",
        reference: "Psalm 42:11"
      },
      {
        text: "Those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.",
        reference: "Isaiah 40:31"
      }
    ]
  },
  {
    name: "God's Presence & Refuge",
    icon: "🛡️",
    tagline: "You are never alone",
    description: "In times of fear and uncertainty, remember that God is your safe place. He is always present, always protecting, always providing refuge for your soul.",
    color: "from-blue-400 to-cyan-500",
    verses: [
      {
        text: "God is our refuge and strength, an ever-present help in trouble.",
        reference: "Psalm 46:1"
      },
      {
        text: "The Lord is near to the brokenhearted and saves the crushed in spirit.",
        reference: "Psalm 34:18"
      },
      {
        text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go.",
        reference: "Joshua 1:9"
      },
      {
        text: "Cast all your anxiety on him because he cares for you.",
        reference: "1 Peter 5:7"
      },
      {
        text: "The Lord himself goes before you and will be with you; he will never leave you nor forsake you. Do not be afraid; do not be discouraged.",
        reference: "Deuteronomy 31:8"
      },
      {
        text: "He who dwells in the shelter of the Most High will rest in the shadow of the Almighty.",
        reference: "Psalm 91:1"
      },
      {
        text: "So do not fear, for I am with you; do not be dismayed, for I am your God. I will strengthen you and help you; I will uphold you with my righteous right hand.",
        reference: "Isaiah 41:10"
      }
    ]
  },
  {
    name: "Strength During Depression",
    icon: "💪",
    tagline: "When you can't go on",
    description: "When depression weighs heavy on your heart, these words offer comfort and remind you that you are not alone. God understands your pain and offers strength for each day.",
    color: "from-purple-400 to-pink-500",
    verses: [
      {
        text: "Come to me, all you who are weary and burdened, and I will give you rest.",
        reference: "Matthew 11:28"
      },
      {
        text: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
        reference: "Psalm 34:18"
      },
      {
        text: "My flesh and my heart may fail, but God is the strength of my heart and my portion forever.",
        reference: "Psalm 73:26"
      },
      {
        text: "He heals the brokenhearted and binds up their wounds.",
        reference: "Psalm 147:3"
      },
      {
        text: "But those who hope in the Lord will renew their strength. They will soar on wings like eagles; they will run and not grow weary, they will walk and not be faint.",
        reference: "Isaiah 40:31"
      },
      {
        text: "I can do all this through him who gives me strength.",
        reference: "Philippians 4:13"
      },
      {
        text: "The Lord will fight for you; you need only to be still.",
        reference: "Exodus 14:14"
      }
    ]
  },
  {
    name: "Peace Over Anxiety",
    icon: "🌿",
    tagline: "Calm for your restless heart",
    description: "When worry and anxiety overwhelm you, these scriptures invite you to release your fears into God's care. Find peace in knowing He holds your future.",
    color: "from-green-400 to-emerald-500",
    verses: [
      {
        text: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds in Christ Jesus.",
        reference: "Philippians 4:6-7"
      },
      {
        text: "Peace I leave with you; my peace I give you. I do not give to you as the world gives. Do not let your hearts be troubled and do not be afraid.",
        reference: "John 14:27"
      },
      {
        text: "Cast all your anxiety on him because he cares for you.",
        reference: "1 Peter 5:7"
      },
      {
        text: "When anxiety was great within me, your consolation brought me joy.",
        reference: "Psalm 94:19"
      },
      {
        text: "Therefore do not worry about tomorrow, for tomorrow will worry about itself. Each day has enough trouble of its own.",
        reference: "Matthew 6:34"
      },
      {
        text: "You will keep in perfect peace those whose minds are steadfast, because they trust in you.",
        reference: "Isaiah 26:3"
      },
      {
        text: "The Lord is my shepherd, I lack nothing. He makes me lie down in green pastures, he leads me beside quiet waters, he refreshes my soul.",
        reference: "Psalm 23:1-3"
      }
    ]
  },
  {
    name: "Faith When Lost",
    icon: "🧭",
    tagline: "Finding your way back",
    description: "When you feel directionless or uncertain about your path, these verses remind you that God guides your steps. Trust in His plan, even when you cannot see the way forward.",
    color: "from-indigo-400 to-blue-500",
    verses: [
      {
        text: "Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.",
        reference: "Proverbs 3:5-6"
      },
      {
        text: "For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.",
        reference: "Jeremiah 29:11"
      },
      {
        text: "Your word is a lamp for my feet, a light on my path.",
        reference: "Psalm 119:105"
      },
      {
        text: "I will instruct you and teach you in the way you should go; I will counsel you with my loving eye on you.",
        reference: "Psalm 32:8"
      },
      {
        text: "The Lord will guide you always; he will satisfy your needs in a sun-scorched land and will strengthen your frame. You will be like a well-watered garden, like a spring whose waters never fail.",
        reference: "Isaiah 58:11"
      },
      {
        text: "Whether you turn to the right or to the left, your ears will hear a voice behind you, saying, 'This is the way; walk in it.'",
        reference: "Isaiah 30:21"
      },
      {
        text: "Jesus said, 'I am the way and the truth and the life. No one comes to the Father except through me.'",
        reference: "John 14:6"
      }
    ]
  },
  {
    name: "Comfort in Grief",
    icon: "🤍",
    tagline: "Healing for broken hearts",
    description: "In moments of loss and sorrow, God's Word offers gentle comfort. He understands your pain and promises to be near you, bringing healing in His time.",
    color: "from-rose-300 to-pink-400",
    verses: [
      {
        text: "Blessed are those who mourn, for they will be comforted.",
        reference: "Matthew 5:4"
      },
      {
        text: "The Lord is close to the brokenhearted and saves those who are crushed in spirit.",
        reference: "Psalm 34:18"
      },
      {
        text: "He will wipe every tear from their eyes. There will be no more death or mourning or crying or pain, for the old order of things has passed away.",
        reference: "Revelation 21:4"
      },
      {
        text: "Praise be to the God and Father of our Lord Jesus Christ, the Father of compassion and the God of all comfort, who comforts us in all our troubles.",
        reference: "2 Corinthians 1:3-4"
      },
      {
        text: "Weeping may stay for the night, but rejoicing comes in the morning.",
        reference: "Psalm 30:5"
      },
      {
        text: "He heals the brokenhearted and binds up their wounds.",
        reference: "Psalm 147:3"
      },
      {
        text: "The Lord is my shepherd, I lack nothing. Even though I walk through the darkest valley, I will fear no evil, for you are with me; your rod and your staff, they comfort me.",
        reference: "Psalm 23:1, 4"
      }
    ]
  },
  {
    name: "Daily Encouragement",
    icon: "☀️",
    tagline: "Light for ordinary moments",
    description: "For everyday moments when you need a reminder of God's love and purpose for your life. These verses offer daily encouragement and strength.",
    color: "from-yellow-300 to-amber-400",
    verses: [
      {
        text: "I can do all this through him who gives me strength.",
        reference: "Philippians 4:13"
      },
      {
        text: "This is the day that the Lord has made; let us rejoice and be glad in it.",
        reference: "Psalm 118:24"
      },
      {
        text: "Be still, and know that I am God.",
        reference: "Psalm 46:10"
      },
      {
        text: "For I am convinced that neither death nor life, neither angels nor demons, neither the present nor the future, nor any powers, neither height nor depth, nor anything else in all creation, will be able to separate us from the love of God that is in Christ Jesus our Lord.",
        reference: "Romans 8:38-39"
      },
      {
        text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
        reference: "Romans 8:28"
      },
      {
        text: "The Lord is my strength and my shield; my heart trusts in him, and he helps me. My heart leaps for joy, and with my song I praise him.",
        reference: "Psalm 28:7"
      },
      {
        text: "Give thanks to the Lord, for he is good; his love endures forever.",
        reference: "Psalm 107:1"
      }
    ]
  },
  {
    name: "Prayer & Surrender",
    icon: "🙏",
    tagline: "Letting go, trusting Him",
    description: "When you need to release control and trust in God's perfect plan. These verses guide you toward surrender, prayer, and finding peace in letting go.",
    color: "from-violet-400 to-purple-500",
    verses: [
      {
        text: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God.",
        reference: "Philippians 4:6"
      },
      {
        text: "Cast all your anxiety on him because he cares for you.",
        reference: "1 Peter 5:7"
      },
      {
        text: "Trust in the Lord with all your heart and lean not on your own understanding.",
        reference: "Proverbs 3:5"
      },
      {
        text: "Be still, and know that I am God.",
        reference: "Psalm 46:10"
      },
      {
        text: "The prayer of a righteous person is powerful and effective.",
        reference: "James 5:16"
      },
      {
        text: "And when you pray, do not keep on babbling like pagans, for they think they will be heard because of their many words. Do not be like them, for your Father knows what you need before you ask him.",
        reference: "Matthew 6:7-8"
      },
      {
        text: "Rejoice always, pray continually, give thanks in all circumstances; for this is God's will for you in Christ Jesus.",
        reference: "1 Thessalonians 5:16-18"
      }
    ]
  }
];

export const reflectionPrompts = [
  "Take a moment to breathe. How does this verse speak to your heart today?",
  "In what way can you see God's presence in your current situation?",
  "What does this promise mean for you right now?",
  "How can you apply this truth to your life today?",
  "What comfort does this verse bring to your spirit?",
  "Where do you need God's light to shine in your life?",
  "How does this remind you that you are not alone?"
];

export function getAllVerses(): (Verse & { category: string })[] {
  return categories.flatMap(category =>
    category.verses.map(verse => ({ ...verse, category: category.name }))
  );
}

export function getRandomVerse(): Verse & { category: string } {
  const allVerses = getAllVerses();
  return allVerses[Math.floor(Math.random() * allVerses.length)];
}

export function getTodayVerse(): Verse & { category: string } {
  const today = new Date();
  const dateString = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
  const stored = localStorage.getItem(`todayVerse-${dateString}`);
  
  if (stored) {
    return JSON.parse(stored);
  }
  
  const verse = getRandomVerse();
  localStorage.setItem(`todayVerse-${dateString}`, JSON.stringify(verse));
  return verse;
}
