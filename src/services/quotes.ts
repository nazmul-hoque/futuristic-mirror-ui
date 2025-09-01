import { QuoteData } from '../types';

// Fallback quotes for offline mode
const FALLBACK_QUOTES: QuoteData[] = [
  {
    id: '1',
    text: 'The future belongs to those who believe in the beauty of their dreams.',
    author: 'Eleanor Roosevelt',
    category: 'dreams'
  },
  {
    id: '2',
    text: 'Success is not final, failure is not fatal: it is the courage to continue that counts.',
    author: 'Winston Churchill',
    category: 'success'
  },
  {
    id: '3',
    text: 'The only way to do great work is to love what you do.',
    author: 'Steve Jobs',
    category: 'work'
  },
  {
    id: '4',
    text: 'Innovation distinguishes between a leader and a follower.',
    author: 'Steve Jobs',
    category: 'innovation'
  },
  {
    id: '5',
    text: 'Life is what happens to you while you\'re busy making other plans.',
    author: 'John Lennon',
    category: 'life'
  },
  {
    id: '6',
    text: 'The way to get started is to quit talking and begin doing.',
    author: 'Walt Disney',
    category: 'action'
  },
  {
    id: '7',
    text: 'Your limitation—it\'s only your imagination.',
    author: 'Unknown',
    category: 'motivation'
  },
  {
    id: '8',
    text: 'Push yourself, because no one else is going to do it for you.',
    author: 'Unknown',
    category: 'motivation'
  },
  {
    id: '9',
    text: 'Great things never come from comfort zones.',
    author: 'Unknown',
    category: 'growth'
  },
  {
    id: '10',
    text: 'Dream it. Wish it. Do it.',
    author: 'Unknown',
    category: 'dreams'
  },
  {
    id: '11',
    text: 'Success doesn\'t just find you. You have to go out and get it.',
    author: 'Unknown',
    category: 'success'
  },
  {
    id: '12',
    text: 'The harder you work for something, the greater you\'ll feel when you achieve it.',
    author: 'Unknown',
    category: 'work'
  },
  {
    id: '13',
    text: 'Dream bigger. Do bigger.',
    author: 'Unknown',
    category: 'dreams'
  },
  {
    id: '14',
    text: 'Don\'t stop when you\'re tired. Stop when you\'re done.',
    author: 'Unknown',
    category: 'perseverance'
  },
  {
    id: '15',
    text: 'Wake up with determination. Go to bed with satisfaction.',
    author: 'Unknown',
    category: 'motivation'
  },
  {
    id: '16',
    text: 'Do something today that your future self will thank you for.',
    author: 'Sean Patrick Flanery',
    category: 'action'
  },
  {
    id: '17',
    text: 'Little things make big days.',
    author: 'Unknown',
    category: 'life'
  },
  {
    id: '18',
    text: 'It\'s going to be hard, but hard does not mean impossible.',
    author: 'Unknown',
    category: 'perseverance'
  },
  {
    id: '19',
    text: 'Don\'t wait for opportunity. Create it.',
    author: 'Unknown',
    category: 'opportunity'
  },
  {
    id: '20',
    text: 'Sometimes we\'re tested not to show our weaknesses, but to discover our strengths.',
    author: 'Unknown',
    category: 'strength'
  }
];

// Affirmations by category
const AFFIRMATIONS = {
  motivation: [
    'I am capable, confident, and ready to embrace new opportunities.',
    'I have the power to create positive change in my life.',
    'I am worthy of success and happiness.',
    'I choose to focus on what I can control and let go of what I cannot.'
  ],
  success: [
    'I am building the foundation for my future success every day.',
    'I attract opportunities that align with my goals.',
    'I am persistent and resilient in pursuing my dreams.',
    'I celebrate my progress and learn from my challenges.'
  ],
  growth: [
    'I embrace challenges as opportunities to grow and learn.',
    'I am constantly evolving and becoming a better version of myself.',
    'I step out of my comfort zone with courage and confidence.',
    'I welcome new experiences and perspectives into my life.'
  ],
  peace: [
    'I am at peace with my journey and trust the process.',
    'I choose calmness and clarity in all situations.',
    'I release what no longer serves me and embrace what empowers me.',
    'I am grateful for this moment and all it has to offer.'
  ],
  strength: [
    'I have overcome challenges before, and I can do it again.',
    'I am stronger than my fears and bigger than my doubts.',
    'I trust in my ability to handle whatever comes my way.',
    'I am resilient, resourceful, and ready for anything.'
  ]
};

// Quote categories
export const QUOTE_CATEGORIES = [
  'motivation',
  'success', 
  'life',
  'wisdom',
  'inspiration',
  'happiness',
  'strength',
  'change'
] as const;

export type QuoteCategory = typeof QUOTE_CATEGORIES[number];

/**
 * Fetch quotes from external API
 */
export const fetchQuotesFromAPI = async (category?: QuoteCategory): Promise<QuoteData[]> => {
  try {
    // Using quotable.io API (free, no API key required)
    let url = 'https://api.quotable.io/quotes?limit=20';
    
    // Add category tag if specified
    if (category) {
      const tagMap: Record<QuoteCategory, string> = {
        motivation: 'motivational',
        success: 'success',
        life: 'life',
        wisdom: 'wisdom',
        inspiration: 'inspirational',
        happiness: 'happiness',
        strength: 'strength',
        change: 'change'
      };
      url += `&tags=${tagMap[category]}`;
    }
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    return data.results?.map((quote: any, index: number) => ({
      id: quote._id || `api-${index}`,
      text: quote.content,
      author: quote.author,
      category: category || 'general'
    })) || [];
    
  } catch (error) {
    console.warn('Failed to fetch quotes from API:', error);
    throw error;
  }
};

/**
 * Get quotes with fallback to local quotes
 */
export const getQuotes = async (category?: QuoteCategory): Promise<QuoteData[]> => {
  try {
    // Try to fetch from API first
    const apiQuotes = await fetchQuotesFromAPI(category);
    if (apiQuotes.length > 0) {
      return apiQuotes;
    }
  } catch (error) {
    console.warn('API fetch failed, using fallback quotes');
  }
  
  // Fallback to local quotes
  if (category) {
    return FALLBACK_QUOTES.filter(quote => quote.category === category);
  }
  
  return FALLBACK_QUOTES;
};

/**
 * Get a random quote from the provided list
 */
export const getRandomQuote = (quotes: QuoteData[]): QuoteData => {
  if (quotes.length === 0) {
    return FALLBACK_QUOTES[0] || {
      id: 'fallback',
      text: 'No quotes available',
      author: 'System',
      category: 'general'
    };
  }
  
  const randomIndex = Math.floor(Math.random() * quotes.length);
  return quotes[randomIndex] || FALLBACK_QUOTES[0] || {
    id: 'fallback',
    text: 'No quotes available',
    author: 'System',
    category: 'general'
  };
};

/**
 * Get a random affirmation for a category
 */
export const getRandomAffirmation = (category: keyof typeof AFFIRMATIONS = 'motivation'): string => {
  const affirmations = AFFIRMATIONS[category] || AFFIRMATIONS.motivation;
  const randomIndex = Math.floor(Math.random() * affirmations.length);
  return affirmations[randomIndex] || 'Stay positive and keep moving forward';
};

/**
 * Get affirmation category based on quote category
 */
export const getAffirmationCategory = (quoteCategory: string): keyof typeof AFFIRMATIONS => {
  const categoryMap: Record<string, keyof typeof AFFIRMATIONS> = {
    motivation: 'motivation',
    success: 'success',
    growth: 'growth',
    life: 'peace',
    strength: 'strength',
    perseverance: 'strength',
    dreams: 'motivation',
    work: 'success',
    action: 'motivation'
  };
  
  return categoryMap[quoteCategory] || 'motivation';
};

/**
 * Get quote of the day (consistent for the same date)
 */
export const getQuoteOfTheDay = (quotes: QuoteData[]): QuoteData => {
  if (quotes.length === 0) {
    return FALLBACK_QUOTES[0] || {
      id: 'fallback',
      text: 'No quotes available',
      author: 'System',
      category: 'general'
    };
  }
  
  // Use current date as seed for consistent daily quote
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const index = dayOfYear % quotes.length;
  
  return quotes[index] || FALLBACK_QUOTES[0] || {
    id: 'fallback',
    text: 'No quotes available',
    author: 'System',
    category: 'general'
  };
};
