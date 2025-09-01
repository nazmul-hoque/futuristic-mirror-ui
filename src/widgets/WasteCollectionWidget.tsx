import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Trash2, 
  Recycle, 
  MapPin, 
  Clock, 
  Leaf,
  AlertTriangle,
  CheckCircle,
  Car,
  Package,
  TreePine,
  Droplets
} from 'lucide-react';

interface CollectionItem {
  type: 'garbage' | 'recycling' | 'organic' | 'bulk' | 'hazardous';
  name: string;
  icon: React.ComponentType<any>;
  color: string;
  scheduledDate: Date;
  isToday: boolean;
  isTomorrow: boolean;
  isPassed: boolean;
  dayName: string | undefined;
  description: string;
}

interface WasteCollectionWidgetProps {
  currentTime?: string;
  userLocation?: {
    latitude?: number;
    longitude?: number;
    city?: string;
  };
}

const WasteCollectionWidget: React.FC<WasteCollectionWidgetProps> = ({ 
  userLocation 
}) => {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [collectionZone, setCollectionZone] = useState<string>('Zone A');

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Simulate collection zone determination based on location
  useEffect(() => {
    if (userLocation?.city) {
      // In a real app, this would API call to city services
      const zones = ['Zone A', 'Zone B', 'Zone C', 'Zone D'];
      const cityHash = userLocation.city.length % zones.length;
      setCollectionZone(zones[cityHash] || 'Zone A');
    }
  }, [userLocation]);

  const generateCollectionSchedule = (): CollectionItem[] => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Base schedule (this would come from city API in real implementation)
    const baseSchedule = [
      {
        type: 'garbage' as const,
        name: 'General Waste',
        icon: Trash2,
        color: 'from-gray-600 to-gray-800',
        dayOffset: (2 - currentDay + 7) % 7, // Tuesday
        description: 'Household garbage, non-recyclable items'
      },
      {
        type: 'recycling' as const,
        name: 'Recycling',
        icon: Recycle,
        color: 'from-blue-500 to-blue-700',
        dayOffset: (5 - currentDay + 7) % 7, // Friday
        description: 'Paper, plastic, glass, metal containers'
      },
      {
        type: 'organic' as const,
        name: 'Organic Waste',
        icon: Leaf,
        color: 'from-green-500 to-green-700',
        dayOffset: (4 - currentDay + 7) % 7, // Thursday
        description: 'Food scraps, yard waste, compostables'
      },
      {
        type: 'bulk' as const,
        name: 'Bulk Items',
        icon: Package,
        color: 'from-orange-500 to-orange-700',
        dayOffset: ((1 - currentDay + 7) % 7) + 7, // Next Monday
        description: 'Large items, furniture, appliances'
      }
    ];

    return baseSchedule.map(item => {
      const scheduledDate = new Date(today);
      scheduledDate.setDate(today.getDate() + item.dayOffset);
      
      const isToday = item.dayOffset === 0;
      const isTomorrow = item.dayOffset === 1;
      const isPassed = item.dayOffset < 0;
      
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayName = dayNames[scheduledDate.getDay()];

      return {
        ...item,
        scheduledDate,
        isToday,
        isTomorrow,
        isPassed,
        dayName
      };
    });
  };

  const collectionSchedule = generateCollectionSchedule();

  const todayCollections = collectionSchedule.filter(item => item.isToday);
  const tomorrowCollections = collectionSchedule.filter(item => item.isTomorrow);

  const getTimeUntilCollection = (collectionDate: Date) => {
    const now = new Date();
    const diffMs = collectionDate.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    }
    return 'Soon';
  };

  const getCollectionTips = () => {
    const tips = [
      "Put bins out by 7 AM on collection day",
      "Rinse containers before recycling",
      "Bag organic waste to prevent spills",
      "Check city website for holiday schedules",
      "Don't overfill bins - lids should close",
      "Sort materials properly to avoid contamination"
    ];
    
    return tips[Math.floor(time.getSeconds() / 10) % tips.length];
  };

  if (!mounted) {
    return (
      <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl">
        <CardContent className="text-center p-8">
          <div className="text-white text-xl">Loading Collection Schedule...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl animate-slide-up overflow-hidden relative shadow-2xl shadow-green-500/10 hover:shadow-green-500/20 transition-all duration-700">
      {/* Environmental pattern background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full">
            <defs>
              <pattern id="eco-pattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
                <g className="text-green-400">
                  <circle cx="30" cy="30" r="15" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3"/>
                  <polygon points="30,15 40,25 30,35 20,25" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4"/>
                  <circle cx="30" cy="30" r="6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5"/>
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#eco-pattern)" />
          </svg>
        </div>

        {/* Floating eco icons */}
        <div className="absolute top-8 right-8 text-green-400/20 animate-pulse">
          <Recycle size={24} />
        </div>
        <div className="absolute bottom-12 left-12 text-blue-400/20 animate-pulse delay-1000">
          <Droplets size={20} />
        </div>
        <div className="absolute top-1/3 left-8 text-green-400/20 animate-pulse delay-500">
          <TreePine size={16} />
        </div>
      </div>

      <CardHeader className="relative z-10">
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <div className="relative group">
            <Trash2 className="text-green-400 animate-pulse filter drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]" size={36} />
            <div className="absolute inset-0 text-green-400 animate-ping opacity-30 group-hover:opacity-50 transition-opacity">
              <Trash2 size={36} />
            </div>
            <div className="absolute -inset-2 bg-green-400/20 rounded-full blur-xl animate-pulse"></div>
          </div>
          <div className="flex flex-col">
            <span className="bg-gradient-to-r from-white via-green-100 to-blue-100 bg-clip-text text-transparent font-black tracking-tight">
              Waste Collection
            </span>
            <span className="text-lg text-green-200">
              Keep Your City Clean
            </span>
          </div>
          <div className="ml-auto px-4 py-2 rounded-full bg-gradient-to-r from-green-500 to-blue-500 text-white text-sm font-bold shadow-xl border border-white/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300">
            <MapPin className="mr-2 inline-block animate-pulse" size={16} />
            {collectionZone} • {userLocation?.city || 'Your City'}
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10 space-y-8">
        {/* Today's Collections Alert */}
        {todayCollections.length > 0 && (
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 rounded-3xl blur-xl animate-pulse-slow"></div>
            <div className="relative bg-gradient-to-br from-red-900/40 to-orange-900/40 rounded-3xl p-6 border border-red-400/30 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center gap-4 mb-4">
                <AlertTriangle className="text-red-300 animate-pulse" size={32} />
                <div>
                  <h3 className="text-2xl font-bold text-white">Collection Today!</h3>
                  <p className="text-red-200">Don't forget to put your bins out</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {todayCollections.map((collection, index) => {
                  const CollectionIcon = collection.icon;
                  return (
                    <div key={index} className="flex items-center gap-3 p-3 bg-red-800/20 rounded-xl border border-red-400/20">
                      <CollectionIcon className="text-red-300" size={24} />
                      <div>
                        <div className="text-white font-bold">{collection.name}</div>
                        <div className="text-red-200 text-sm">{collection.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tomorrow's Collections */}
        {tomorrowCollections.length > 0 && (
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-3xl blur-xl"></div>
            <div className="relative bg-gradient-to-br from-yellow-900/40 to-orange-900/40 rounded-3xl p-6 border border-yellow-400/30 backdrop-blur-xl shadow-xl">
              <div className="flex items-center gap-4 mb-4">
                <Clock className="text-yellow-300" size={24} />
                <h3 className="text-xl font-bold text-white">Tomorrow's Collections</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {tomorrowCollections.map((collection, index) => {
                  const CollectionIcon = collection.icon;
                  return (
                    <div key={index} className="flex items-center gap-3 p-3 bg-yellow-800/20 rounded-xl border border-yellow-400/20">
                      <CollectionIcon className="text-yellow-300" size={20} />
                      <div>
                        <div className="text-white font-semibold">{collection.name}</div>
                        <div className="text-yellow-200 text-sm">{collection.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Full Collection Schedule */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collectionSchedule.map((collection) => {
            const CollectionIcon = collection.icon;
            
            return (
              <div
                key={collection.type}
                className={`relative group transition-all duration-300 ${
                  collection.isToday ? 'scale-105' : ''
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${collection.color}/20 rounded-2xl blur-lg ${
                  collection.isToday ? 'animate-pulse-slow' : ''
                }`}></div>
                <div className={`relative p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
                  collection.isToday 
                    ? 'border-red-400/60 bg-red-900/40 shadow-xl shadow-red-500/20' 
                    : collection.isTomorrow
                    ? 'border-yellow-400/60 bg-yellow-900/40 shadow-xl shadow-yellow-500/20'
                    : 'border-gray-500/30 bg-gray-800/40 hover:border-gray-400/50'
                }`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <CollectionIcon 
                        className={`${
                          collection.isToday 
                            ? 'text-red-300' 
                            : collection.isTomorrow
                            ? 'text-yellow-300'
                            : 'text-gray-300'
                        } transition-colors`} 
                        size={28} 
                      />
                      <div>
                        <div className={`font-bold text-lg ${
                          collection.isToday 
                            ? 'text-white' 
                            : collection.isTomorrow
                            ? 'text-white'
                            : 'text-gray-200'
                        }`}>
                          {collection.name}
                        </div>
                        <div className={`text-sm ${
                          collection.isToday 
                            ? 'text-red-200' 
                            : collection.isTomorrow
                            ? 'text-yellow-200'
                            : 'text-gray-400'
                        }`}>
                          {collection.description}
                        </div>
                      </div>
                    </div>
                    {collection.isToday && (
                      <AlertTriangle className="text-red-400 animate-pulse" size={20} />
                    )}
                    {collection.isTomorrow && (
                      <Clock className="text-yellow-400" size={20} />
                    )}
                  </div>
                  
                  <div className="border-t border-gray-600/30 pt-3">
                    <div className="flex justify-between items-center">
                      <div className={`font-bold ${
                        collection.isToday 
                          ? 'text-red-200' 
                          : collection.isTomorrow
                          ? 'text-yellow-200'
                          : 'text-gray-300'
                      }`}>
                        {collection.dayName}
                      </div>
                      <div className={`text-sm ${
                        collection.isToday 
                          ? 'text-red-300' 
                          : collection.isTomorrow
                          ? 'text-yellow-300'
                          : 'text-gray-400'
                      }`}>
                        {collection.isToday 
                          ? 'Today' 
                          : collection.isTomorrow 
                          ? 'Tomorrow'
                          : getTimeUntilCollection(collection.scheduledDate)
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Collection Tips */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-2xl blur-lg"></div>
          <div className="relative bg-gradient-to-br from-emerald-900/40 to-teal-900/40 rounded-2xl p-6 border border-emerald-400/30 backdrop-blur-xl shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="text-emerald-400" size={24} />
              <h4 className="text-white font-bold text-lg">Collection Tips</h4>
            </div>
            <p className="text-emerald-200 text-center text-lg">
              💡 {getCollectionTips()}
            </p>
          </div>
        </div>

        {/* Environmental Impact */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl blur-lg"></div>
            <div className="relative bg-gradient-to-br from-blue-900/40 to-cyan-900/40 p-4 rounded-2xl border border-blue-400/30 backdrop-blur-xl">
              <div className="text-center">
                <Recycle className="text-blue-400 mx-auto mb-2" size={32} />
                <div className="text-blue-200 font-bold text-lg">Recycling Rate</div>
                <div className="text-white text-2xl font-bold">68%</div>
                <div className="text-blue-300 text-sm">City Average</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-2xl blur-lg"></div>
            <div className="relative bg-gradient-to-br from-green-900/40 to-emerald-900/40 p-4 rounded-2xl border border-green-400/30 backdrop-blur-xl">
              <div className="text-center">
                <Leaf className="text-green-400 mx-auto mb-2" size={32} />
                <div className="text-green-200 font-bold text-lg">CO₂ Saved</div>
                <div className="text-white text-2xl font-bold">2.4t</div>
                <div className="text-green-300 text-sm">This Month</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-2xl blur-lg"></div>
            <div className="relative bg-gradient-to-br from-purple-900/40 to-pink-900/40 p-4 rounded-2xl border border-purple-400/30 backdrop-blur-xl">
              <div className="text-center">
                <Car className="text-purple-400 mx-auto mb-2" size={32} />
                <div className="text-purple-200 font-bold text-lg">Next Pickup</div>
                <div className="text-white text-2xl font-bold">7 AM</div>
                <div className="text-purple-300 text-sm">Tuesday</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(WasteCollectionWidget);
