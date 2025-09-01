import { useState, useEffect, useCallback } from 'react';
import { QuoteData } from '../types';
import { 
  getQuotes, 
  getRandomQuote, 
  getQuoteOfTheDay, 
  getRandomAffirmation, 
  getAffirmationCategory,
  QuoteCategory
} from '../services/quotes';

interface UseQuotesReturn {
  currentQuote: QuoteData | null;
  currentAffirmation: string;
  isLoading: boolean;
  error: string | null;
  currentCategory: QuoteCategory;
  refreshQuote: () => void;
  changeCategory: (category: QuoteCategory) => void;
  getNextQuote: () => void;
  useQuoteOfTheDay: boolean;
  toggleQuoteOfTheDay: () => void;
}

interface UseQuotesOptions {
  autoRotate?: boolean;
  rotationInterval?: number; // in milliseconds
  defaultCategory?: QuoteCategory;
  startWithQuoteOfTheDay?: boolean;
}

const DEFAULT_OPTIONS: UseQuotesOptions = {
  autoRotate: true,
  rotationInterval: 60000, // 1 minute
  defaultCategory: 'motivation',
  startWithQuoteOfTheDay: true,
};

/**
 * Custom hook for managing dynamic quotes
 */
export const useQuotes = (options: UseQuotesOptions = {}): UseQuotesReturn => {
  const {
    autoRotate = DEFAULT_OPTIONS.autoRotate,
    rotationInterval = DEFAULT_OPTIONS.rotationInterval!,
    defaultCategory = DEFAULT_OPTIONS.defaultCategory!,
    startWithQuoteOfTheDay = DEFAULT_OPTIONS.startWithQuoteOfTheDay,
  } = options;

  const [currentQuote, setCurrentQuote] = useState<QuoteData | null>(null);
  const [currentAffirmation, setCurrentAffirmation] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentCategory, setCurrentCategory] = useState<QuoteCategory>(defaultCategory);
  const [availableQuotes, setAvailableQuotes] = useState<QuoteData[]>([]);
  const [useQuoteOfTheDay, setUseQuoteOfTheDay] = useState<boolean>(startWithQuoteOfTheDay || false);
  const [quoteIndex, setQuoteIndex] = useState<number>(0);

  /**
   * Fetch quotes for the current category
   */
  const fetchQuotes = useCallback(async (category: QuoteCategory) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const quotes = await getQuotes(category);
      setAvailableQuotes(quotes);
      
      // Set initial quote
      if (quotes.length > 0) {
        const initialQuote = useQuoteOfTheDay 
          ? getQuoteOfTheDay(quotes)
          : getRandomQuote(quotes);
        setCurrentQuote(initialQuote);
        
        // Find the index of the initial quote for rotation
        const initialIndex = quotes.findIndex(q => q.id === initialQuote.id);
        setQuoteIndex(initialIndex >= 0 ? initialIndex : 0);
      }
      
      // Set affirmation based on category
      const affirmationCategory = getAffirmationCategory(category);
      setCurrentAffirmation(getRandomAffirmation(affirmationCategory));
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch quotes';
      setError(errorMessage);
      console.error('Error fetching quotes:', err);
    } finally {
      setIsLoading(false);
    }
  }, [useQuoteOfTheDay]);

  /**
   * Get the next quote in rotation
   */
  const getNextQuote = useCallback(() => {
    if (availableQuotes.length === 0) return;
    
    if (useQuoteOfTheDay) {
      // For quote of the day, get a new random affirmation
      const affirmationCategory = getAffirmationCategory(currentCategory);
      setCurrentAffirmation(getRandomAffirmation(affirmationCategory));
      return;
    }
    
    const nextIndex = (quoteIndex + 1) % availableQuotes.length;
    const nextQuoteData = availableQuotes[nextIndex];
    
    // Check if the quote exists before setting it
    if (nextQuoteData) {
      setQuoteIndex(nextIndex);
      setCurrentQuote(nextQuoteData);
      
      // Update affirmation
      const affirmationCategory = getAffirmationCategory(nextQuoteData.category);
      setCurrentAffirmation(getRandomAffirmation(affirmationCategory));
    }
  }, [availableQuotes, quoteIndex, useQuoteOfTheDay, currentCategory]);

  /**
   * Refresh current quote (fetch new random quote)
   */
  const refreshQuote = useCallback(() => {
    if (availableQuotes.length === 0) {
      fetchQuotes(currentCategory);
      return;
    }
    
    const newQuote = useQuoteOfTheDay 
      ? getQuoteOfTheDay(availableQuotes)
      : getRandomQuote(availableQuotes);
    setCurrentQuote(newQuote);
    
    // Update affirmation
    const affirmationCategory = getAffirmationCategory(newQuote.category);
    setCurrentAffirmation(getRandomAffirmation(affirmationCategory));
    
    // Update index for rotation
    const newIndex = availableQuotes.findIndex(q => q.id === newQuote.id);
    setQuoteIndex(newIndex >= 0 ? newIndex : 0);
  }, [availableQuotes, currentCategory, useQuoteOfTheDay]);

  /**
   * Change quote category
   */
  const changeCategory = useCallback((category: QuoteCategory) => {
    if (category !== currentCategory) {
      setCurrentCategory(category);
      fetchQuotes(category);
    }
  }, [currentCategory, fetchQuotes]);

  /**
   * Toggle between quote of the day and rotating quotes
   */
  const toggleQuoteOfTheDay = useCallback(() => {
    setUseQuoteOfTheDay(prev => {
      const newValue = !prev;
      if (availableQuotes.length > 0) {
        const quote = newValue 
          ? getQuoteOfTheDay(availableQuotes)
          : getRandomQuote(availableQuotes);
        setCurrentQuote(quote);
        
        const index = availableQuotes.findIndex(q => q.id === quote.id);
        setQuoteIndex(index >= 0 ? index : 0);
      }
      return newValue;
    });
  }, [availableQuotes]);

  // Initial fetch
  useEffect(() => {
    fetchQuotes(currentCategory);
  }, [fetchQuotes, currentCategory]);

  // Auto-rotation effect
  useEffect(() => {
    if (!autoRotate || useQuoteOfTheDay || availableQuotes.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      getNextQuote();
    }, rotationInterval);

    return () => clearInterval(interval);
  }, [autoRotate, rotationInterval, useQuoteOfTheDay, availableQuotes.length, getNextQuote]);

  // Update quote of the day at midnight
  useEffect(() => {
    if (!useQuoteOfTheDay || availableQuotes.length === 0) return;

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const msUntilMidnight = tomorrow.getTime() - now.getTime();

    const timeout = setTimeout(() => {
      const newQuote = getQuoteOfTheDay(availableQuotes);
      setCurrentQuote(newQuote);
      
      const affirmationCategory = getAffirmationCategory(newQuote.category);
      setCurrentAffirmation(getRandomAffirmation(affirmationCategory));
    }, msUntilMidnight);

    return () => clearTimeout(timeout);
  }, [useQuoteOfTheDay, availableQuotes]);

  return {
    currentQuote,
    currentAffirmation,
    isLoading,
    error,
    currentCategory,
    refreshQuote,
    changeCategory,
    getNextQuote,
    useQuoteOfTheDay,
    toggleQuoteOfTheDay,
  };
};
