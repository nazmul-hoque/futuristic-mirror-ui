import { OutfitAnalysis, MoodAnalysis } from '../types';

/**
 * Analyzes outfit and mood based on time of day
 * This is a mock implementation that simulates real analysis
 */
export const analyzeOutfitAndMood = (): { outfitAnalysis: OutfitAnalysis; moodAnalysis: MoodAnalysis } => {
  const timeOfDay = new Date().getHours();
  const minute = new Date().getMinutes();

  // Outfit analysis based on time of day
  let dominantColorPool: string[] = [];
  let stylePool: string[] = [];
  let recommendationPool: string[][] = [];

  // Morning hours
  if (timeOfDay >= 5 && timeOfDay < 12) {
    dominantColorPool = ['Light Blue', 'Cream', 'Soft Pink', 'Mint Green', 'Lavender'];
    stylePool = ['Casual', 'Smart Casual', 'Comfortable', 'Fresh'];
    recommendationPool = [
      ['Consider a light jacket for the morning chill', 'A colorful accessory would brighten your look', 'Perfect for a productive morning'],
      ['Ideal for morning meetings', 'Try adding a watch to complete this look', 'Great foundation for a busy day']
    ];
  } 
  // Afternoon hours
  else if (timeOfDay >= 12 && timeOfDay < 18) {
    dominantColorPool = ['Navy Blue', 'Forest Green', 'Burgundy', 'Charcoal', 'Royal Blue'];
    stylePool = ['Business Casual', 'Smart Casual', 'Formal', 'Professional'];
    recommendationPool = [
      ['Perfect for afternoon meetings', 'Consider rolling up sleeves for a more casual afternoon look', 'Add a simple necklace or tie to elevate this'],
      ['Great balance of comfort and professionalism', 'This versatile look transitions well to evening', 'Try contrasting accessories']
    ];
  } 
  // Evening hours
  else {
    dominantColorPool = ['Black', 'Dark Blue', 'Emerald', 'Burgundy', 'Deep Purple'];
    stylePool = ['Elegant', 'Smart Casual', 'Evening Casual', 'Relaxed Formal'];
    recommendationPool = [
      ['This look transitions well to dinner plans', 'Consider adding statement jewelry', 'A light scarf would add sophistication'],
      ['Perfect for evening gatherings', 'Try a darker shade of accessories', 'Add a fragrance to complement this look']
    ];
  }

  // General fit options
  const fits = ['Well-Fitted', 'Tailored', 'Comfortable', 'Relaxed', 'Elegant'];

  // Mood analysis based on time of day
  let moodPool: string[] = [];
  let energyPool: string[] = [];
  let emojiPool: string[] = [];
  let moodRecommendationPool: string[][] = [];

  // Morning
  if (timeOfDay >= 5 && timeOfDay < 12) {
    moodPool = ['Fresh', 'Motivated', 'Ready', 'Curious', 'Optimistic'];
    energyPool = ['Rising', 'Building', 'Awakening', 'Fresh'];
    emojiPool = ['🌅', '😊', '☕', '🌞', '✨'];
    moodRecommendationPool = [
      ['Set your intentions for the day', 'Enjoy a nutritious breakfast', 'Take a moment to prioritize tasks'],
      ['Morning stretches can boost your energy', 'Consider a short meditation', 'Hydrate with water or tea']
    ];
  } 
  // Afternoon
  else if (timeOfDay >= 12 && timeOfDay < 18) {
    moodPool = ['Focused', 'Determined', 'Balanced', 'Productive', 'Confident'];
    energyPool = ['Steady', 'Peak', 'Sustained', 'Active'];
    emojiPool = ['💪', '🎯', '⚡', '🔥', '🌟'];
    moodRecommendationPool = [
      ['Stay hydrated throughout the afternoon', 'Take short breaks to maintain focus', 'Consider a healthy snack'],
      ['Perfect time for important tasks', 'Your energy is at its peak', 'Good moment for creative work']
    ];
  } 
  // Evening
  else {
    moodPool = ['Calm', 'Reflective', 'Peaceful', 'Contemplative', 'Serene'];
    energyPool = ['Winding Down', 'Relaxed', 'Gentle', 'Settling'];
    emojiPool = ['🌙', '🌆', '🍵', '📚', '🧘‍♀️'];
    moodRecommendationPool = [
      ['Consider a relaxing evening ritual', 'Reflect on today\'s achievements', 'Prepare for restful sleep'],
      ['Gentle stretching can ease tension', 'Try journaling your thoughts', 'Disconnect from screens']
    ];
  }

  // Calculate indices using current minute as a seed for more stable results
  const colorIndex = minute % dominantColorPool.length;
  const styleIndex = Math.floor(minute / 10) % stylePool.length;
  const fitIndex = (minute + 3) % fits.length;
  const recommendationIndex = Math.floor(minute / 15) % recommendationPool.length;

  const moodIndex = (minute + 7) % moodPool.length;
  const energyIndex = Math.floor(minute / 12) % energyPool.length;
  const emojiIndex = (minute + 5) % emojiPool.length;
  const moodRecommendationIndex = Math.floor(minute / 20) % moodRecommendationPool.length;

  // Calculate confidence based on lighting conditions (simulated)
  const confidence = Math.min(99, 75 + Math.floor(Math.sin(minute / 10) * 10) + 10);

  const outfitAnalysis: OutfitAnalysis = {
    dominant_color: dominantColorPool[colorIndex] || 'Unknown',
    style_type: stylePool[styleIndex] || 'Casual',
    fit: fits[fitIndex] || 'Unknown',
    recommendations: recommendationPool[recommendationIndex] || ['No recommendations available'],
    confidence: confidence
  };

  const moodAnalysis: MoodAnalysis = {
    current_mood: moodPool[moodIndex] || 'Neutral',
    energy_level: energyPool[energyIndex] || 'Moderate',
    recommendations: moodRecommendationPool[moodRecommendationIndex] || ['Take a moment to breathe'],
    emoji: emojiPool[emojiIndex] || '😊'
  };

  return { outfitAnalysis, moodAnalysis };
};

/**
 * Captures a frame from video element for analysis
 */
export const captureVideoFrame = (videoRef: React.RefObject<HTMLVideoElement>): string | null => {
  if (!videoRef.current) return null;

  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return null;

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    ctx.drawImage(videoRef.current, 0, 0);
    
    return canvas.toDataURL('image/jpeg', 0.8);
  } catch (error) {
    console.error('Error capturing video frame:', error);
    return null;
  }
};
