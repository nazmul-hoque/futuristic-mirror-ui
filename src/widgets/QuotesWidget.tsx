import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Quote, RefreshCw, Sparkles } from 'lucide-react';
import { useQuotes } from '../hooks/useQuotes';

const QuotesWidget: React.FC = () => {
  const {
    currentQuote,
    currentAffirmation,
    isLoading,
    error,
    currentCategory,
    refreshQuote,
    useQuoteOfTheDay,
    toggleQuoteOfTheDay,
  } = useQuotes({
    autoRotate: true,
    rotationInterval: 120000, // 2 minutes
    defaultCategory: 'motivation',
    startWithQuoteOfTheDay: true,
  });

  if (error) {
    return (
      <Card className="bg-gradient-to-br from-red-900/20 to-orange-900/20 border-red-500/30 backdrop-blur-md animate-slide-up">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
            <Quote className="text-red-400" size={36} />
            Daily Inspiration
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-red-200">Failed to load quotes</p>
          <button 
            onClick={refreshQuote}
            className="mt-4 px-4 py-2 bg-red-500/20 text-red-200 rounded-lg hover:bg-red-500/30 transition-colors"
          >
            Retry
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-amber-900/20 to-orange-900/20 border-amber-500/30 backdrop-blur-md animate-slide-up">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <Quote className="text-amber-400" size={36} />
          Daily Inspiration
          <div className="ml-auto flex gap-2">
            {useQuoteOfTheDay && (
              <Sparkles className="text-amber-300" size={24} />
            )}
            <button
              onClick={refreshQuote}
              disabled={isLoading}
              className="text-amber-300 hover:text-amber-100 transition-colors disabled:opacity-50"
              title="Get new quote"
            >
              <RefreshCw className={`${isLoading ? 'animate-spin' : ''}`} size={24} />
            </button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-center">
        <div className="mb-6">
          <Quote className="text-amber-400 mx-auto mb-4" size={48} />
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-16 bg-white/10 rounded mb-4"></div>
              <div className="h-6 bg-white/10 rounded w-1/2 mx-auto"></div>
            </div>
          ) : currentQuote ? (
            <>
              <blockquote className="text-2xl text-white font-light italic leading-relaxed mb-4">
                "{currentQuote.text}"
              </blockquote>
              <cite className="text-amber-200 text-lg">— {currentQuote.author}</cite>
              {currentQuote.category && (
                <div className="mt-2">
                  <span className="inline-block px-3 py-1 bg-amber-500/20 text-amber-200 text-sm rounded-full">
                    {currentQuote.category}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="text-amber-200">Loading inspiration...</div>
          )}
        </div>
        <div className="bg-white/10 p-4 rounded-lg">
          <p className="text-amber-100 mb-3">Today's Affirmation:</p>
          <p className="text-white font-medium">{currentAffirmation}</p>
        </div>
        
        <div className="mt-4 flex justify-center gap-2">
          <button
            onClick={toggleQuoteOfTheDay}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              useQuoteOfTheDay 
                ? 'bg-amber-500/30 text-amber-200' 
                : 'bg-white/10 text-white/70 hover:bg-white/20'
            }`}
          >
            Quote of the Day
          </button>
          <span className="text-amber-300 text-sm self-center">
            Category: {currentCategory}
          </span>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(QuotesWidget);
