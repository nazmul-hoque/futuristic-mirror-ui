import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Clock, 
  Compass, 
  Calendar, 
  Sun, 
  Moon, 
  Star,
  MapPin,
  Sunrise,
  Sunset,
  Zap,
  CheckCircle,
  AlertCircle,
  Navigation
} from 'lucide-react';

interface PrayerTime {
  name: string;
  time: string;
  arabicName: string;
  icon: React.ComponentType<any>;
  color: string;
  isNext: boolean;
  isPassed: boolean;
}

interface PrayerTimesWidgetProps {
  currentTime?: string;
  userLocation?: {
    latitude?: number;
    longitude?: number;
    city?: string;
  };
}

const PrayerTimesWidget: React.FC<PrayerTimesWidgetProps> = ({ currentTime, userLocation }) => {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Calculate Qibla direction based on user location
  useEffect(() => {
    if (userLocation?.latitude && userLocation?.longitude) {
      // Kaaba coordinates: 21.4225° N, 39.8262° E
      const kaabaLat = 21.4225;
      const kaabaLng = 39.8262;
      const userLat = userLocation.latitude;
      const userLng = userLocation.longitude;

      // Calculate bearing to Kaaba
      const dLng = (kaabaLng - userLng) * Math.PI / 180;
      const lat1 = userLat * Math.PI / 180;
      const lat2 = kaabaLat * Math.PI / 180;

      const y = Math.sin(dLng) * Math.cos(lat2);
      const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);

      let bearing = Math.atan2(y, x) * 180 / Math.PI;
      bearing = (bearing + 360) % 360; // Normalize to 0-360

      setQiblaDirection(bearing);
    }
  }, [userLocation]);

  // Sample prayer times - in real app would use Islamic prayer time calculation APIs
  const calculatePrayerTimes = (): PrayerTime[] => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    // Base prayer times (would be calculated based on location and date in real app)
    const prayerTimes = [
      {
        name: 'Fajr',
        time: '05:15',
        arabicName: 'الفجر',
        icon: Sunrise,
        color: 'from-indigo-500 to-purple-500',
        timeInMinutes: 5 * 60 + 15
      },
      {
        name: 'Dhuhr',
        time: '12:30',
        arabicName: 'الظهر',
        icon: Sun,
        color: 'from-yellow-500 to-orange-500',
        timeInMinutes: 12 * 60 + 30
      },
      {
        name: 'Asr',
        time: '15:45',
        arabicName: 'العصر',
        icon: Sun,
        color: 'from-orange-500 to-red-500',
        timeInMinutes: 15 * 60 + 45
      },
      {
        name: 'Maghrib',
        time: '18:20',
        arabicName: 'المغرب',
        icon: Sunset,
        color: 'from-red-500 to-pink-500',
        timeInMinutes: 18 * 60 + 20
      },
      {
        name: 'Isha',
        time: '19:45',
        arabicName: 'العشاء',
        icon: Moon,
        color: 'from-purple-500 to-indigo-500',
        timeInMinutes: 19 * 60 + 45
      }
    ];

    // Find next prayer and mark passed prayers
    let nextPrayerFound = false;
    return prayerTimes.map(prayer => {
      const isPassed = currentTimeInMinutes > prayer.timeInMinutes;
      const isNext = !nextPrayerFound && !isPassed;
      
      if (isNext) {
        nextPrayerFound = true;
      }

      return {
        ...prayer,
        isPassed,
        isNext
      };
    });
  };

  const prayerTimes = calculatePrayerTimes();
  const nextPrayer = prayerTimes.find(prayer => prayer.isNext) || prayerTimes[0]; // If all passed, next is Fajr tomorrow

  // Get time until next prayer
  const getTimeUntilNextPrayer = () => {
    if (!nextPrayer) return '';

    const now = new Date();
    const [hours, minutes] = nextPrayer.time.split(':').map(Number);
    const nextPrayerTime = new Date();
    nextPrayerTime.setHours(hours, minutes, 0, 0);

    // If prayer time has passed today, it's tomorrow
    if (nextPrayerTime <= now) {
      nextPrayerTime.setDate(nextPrayerTime.getDate() + 1);
    }

    const diffMs = nextPrayerTime.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (diffHours > 0) {
      return `${diffHours}h ${diffMinutes}m`;
    }
    return `${diffMinutes}m`;
  };

  // Get Islamic date (simplified - would use proper Hijri calendar calculation)
  const getIslamicDate = () => {
    // This is a simplified calculation - in real app would use proper Hijri calendar library
    const gregorianDate = new Date();
    const islamicYear = 1446; // Current approximate year
    const islamicMonths = [
      'Muharram', 'Safar', 'Rabi\' al-Awwal', 'Rabi\' al-Thani',
      'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Sha\'ban',
      'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'
    ];
    
    const monthIndex = Math.floor(Math.random() * 12); // Simplified
    const day = Math.floor(Math.random() * 29) + 1; // Simplified
    
    return {
      day,
      month: islamicMonths[monthIndex],
      year: islamicYear
    };
  };

  const islamicDate = getIslamicDate();

  if (!mounted) {
    return (
      <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl">
        <CardContent className="text-center p-8">
          <div className="text-white text-xl">Loading Prayer Times...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl animate-slide-up overflow-hidden relative shadow-2xl shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all duration-700">
      {/* Islamic pattern background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Geometric Islamic patterns */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full">
            <defs>
              <pattern id="islamic-pattern" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
                <g className="text-emerald-400">
                  <circle cx="40" cy="40" r="20" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3"/>
                  <polygon points="40,20 52,32 40,44 28,32" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4"/>
                  <circle cx="40" cy="40" r="8" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5"/>
                </g>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#islamic-pattern)" />
          </svg>
        </div>

        {/* Floating crescents and stars */}
        <div className="absolute top-8 right-8 text-emerald-400/20 animate-pulse">
          <Star size={24} />
        </div>
        <div className="absolute bottom-12 left-12 text-emerald-400/20 animate-pulse delay-1000">
          <Moon size={20} />
        </div>
        <div className="absolute top-1/3 left-8 text-emerald-400/20 animate-pulse delay-500">
          <Star size={16} />
        </div>

        {/* Radial glow */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-96 h-96 border border-emerald-400/10 rounded-full animate-ping-slow"></div>
          <div className="absolute inset-8 border border-emerald-400/5 rounded-full animate-ping-slower"></div>
        </div>
      </div>

      <CardHeader className="relative z-10">
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <div className="relative group">
            <Moon className="text-emerald-400 animate-pulse filter drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]" size={36} />
            <div className="absolute inset-0 text-emerald-400 animate-ping opacity-30 group-hover:opacity-50 transition-opacity">
              <Moon size={36} />
            </div>
            <div className="absolute -inset-2 bg-emerald-400/20 rounded-full blur-xl animate-pulse"></div>
          </div>
          <div className="flex flex-col">
            <span className="bg-gradient-to-r from-white via-emerald-100 to-green-100 bg-clip-text text-transparent font-black tracking-tight">
              Prayer Times
            </span>
            <span className="text-lg text-emerald-200 font-arabic">
              أوقات الصلاة
            </span>
          </div>
          <div className="ml-auto px-4 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-green-500 text-white text-sm font-bold shadow-xl border border-white/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300">
            <Compass className="mr-2 inline-block animate-pulse" size={16} />
            {userLocation?.city || 'Your Location'}
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10 space-y-8">
        {/* Next Prayer Alert */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-green-500/20 rounded-3xl blur-xl animate-pulse-slow"></div>
          <div className="relative bg-gradient-to-br from-emerald-900/40 to-green-900/40 rounded-3xl p-6 border border-emerald-400/30 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <nextPrayer.icon className="text-emerald-300 filter drop-shadow-lg" size={40} />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{nextPrayer.name}</h3>
                  <p className="text-emerald-200 text-xl font-arabic">{nextPrayer.arabicName}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-mono font-bold text-white">{nextPrayer.time}</div>
                <div className="text-emerald-300 font-bold">
                  {getTimeUntilNextPrayer()} remaining
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* All Prayer Times Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prayerTimes.map((prayer, index) => {
            const PrayerIcon = prayer.icon;
            
            return (
              <div
                key={prayer.name}
                className={`relative group transition-all duration-300 ${
                  prayer.isNext ? 'scale-105' : ''
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${prayer.color}/20 rounded-2xl blur-lg ${
                  prayer.isNext ? 'animate-pulse-slow' : ''
                }`}></div>
                <div className={`relative p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
                  prayer.isNext 
                    ? 'border-emerald-400/60 bg-emerald-900/40 shadow-xl shadow-emerald-500/20' 
                    : prayer.isPassed
                    ? 'border-gray-500/30 bg-gray-800/20 opacity-60'
                    : 'border-gray-500/30 bg-gray-800/40 hover:border-gray-400/50'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <PrayerIcon 
                        className={`${
                          prayer.isNext 
                            ? 'text-emerald-300' 
                            : prayer.isPassed 
                            ? 'text-gray-400' 
                            : 'text-white'
                        } transition-colors`} 
                        size={24} 
                      />
                      <div>
                        <div className={`font-bold ${
                          prayer.isNext 
                            ? 'text-white' 
                            : prayer.isPassed 
                            ? 'text-gray-400' 
                            : 'text-gray-200'
                        }`}>
                          {prayer.name}
                        </div>
                        <div className={`text-sm font-arabic ${
                          prayer.isNext 
                            ? 'text-emerald-200' 
                            : prayer.isPassed 
                            ? 'text-gray-500' 
                            : 'text-gray-400'
                        }`}>
                          {prayer.arabicName}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`font-mono font-bold ${
                        prayer.isNext 
                          ? 'text-emerald-200' 
                          : prayer.isPassed 
                          ? 'text-gray-500' 
                          : 'text-gray-300'
                      }`}>
                        {prayer.time}
                      </div>
                      {prayer.isPassed && (
                        <CheckCircle className="text-green-400 ml-auto mt-1" size={16} />
                      )}
                      {prayer.isNext && (
                        <AlertCircle className="text-yellow-400 ml-auto mt-1 animate-pulse" size={16} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Qibla Direction */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 rounded-3xl blur-xl"></div>
          <div className="relative bg-gradient-to-br from-cyan-900/40 to-emerald-900/40 rounded-3xl p-6 border border-cyan-400/30 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Compass className="text-cyan-300" size={32} />
                <div>
                  <h3 className="text-xl font-bold text-white">Qibla Direction</h3>
                  <p className="text-cyan-200 font-arabic">اتجاه القبلة</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">{qiblaDirection.toFixed(0)}°</div>
                <div className="text-cyan-300 text-sm">from North</div>
              </div>
            </div>
            
            {/* Compass visualization */}
            <div className="flex justify-center">
              <div className="relative w-32 h-32">
                {/* Compass background */}
                <div className="absolute inset-0 rounded-full border-2 border-cyan-400/30 bg-gradient-to-br from-cyan-900/20 to-emerald-900/20"></div>
                
                {/* Cardinal directions */}
                <div className="absolute top-1 left-1/2 transform -translate-x-1/2 text-white text-xs font-bold">N</div>
                <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 text-white text-xs font-bold">S</div>
                <div className="absolute left-1 top-1/2 transform -translate-y-1/2 text-white text-xs font-bold">W</div>
                <div className="absolute right-1 top-1/2 transform -translate-y-1/2 text-white text-xs font-bold">E</div>
                
                {/* Qibla direction arrow */}
                <div 
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 origin-center transition-transform duration-1000"
                  style={{ transform: `translate(-50%, -50%) rotate(${qiblaDirection}deg)` }}
                >
                  <Navigation className="text-emerald-400 drop-shadow-lg" size={24} />
                </div>
                
                {/* Center dot */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-emerald-400 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Islamic Calendar Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Islamic Date */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 rounded-2xl blur-lg"></div>
            <div className="relative bg-gradient-to-br from-purple-900/40 to-indigo-900/40 p-6 rounded-2xl border border-purple-400/30 backdrop-blur-xl shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <Calendar className="text-purple-400" size={24} />
                <span className="text-white font-bold text-lg">Islamic Date</span>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-2">
                  {islamicDate.day} {islamicDate.month}
                </div>
                <div className="text-purple-200 text-lg">
                  {islamicDate.year} AH
                </div>
                <div className="text-purple-300 text-sm mt-2 font-arabic">
                  التقويم الهجري
                </div>
              </div>
            </div>
          </div>

          {/* Prayer Settings */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl blur-lg"></div>
            <div className="relative bg-gradient-to-br from-amber-900/40 to-orange-900/40 p-6 rounded-2xl border border-amber-400/30 backdrop-blur-xl shadow-xl">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="text-amber-400" size={24} />
                <span className="text-white font-bold text-lg">Settings</span>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Calculation Method:</span>
                  <span className="text-amber-200">Islamic Society</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Madhab:</span>
                  <span className="text-amber-200">Standard</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Location:</span>
                  <span className="text-amber-200">{userLocation?.city || 'Auto'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Daily Dhikr Reminder */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-rose-500/20 to-pink-500/20 rounded-2xl blur-lg"></div>
          <div className="relative bg-gradient-to-br from-rose-900/40 to-pink-900/40 rounded-2xl p-6 border border-rose-400/30 backdrop-blur-xl shadow-xl">
            <div className="text-center">
              <Star className="text-rose-400 mx-auto mb-3" size={32} />
              <h4 className="text-white font-bold text-lg mb-2">Daily Dhikr</h4>
              <p className="text-rose-200 mb-3 font-arabic text-xl">
                سُبْحَانَ اللهِ وَبِحَمْدِهِ
              </p>
              <p className="text-rose-300 text-sm mb-4">
                "Glory is to Allah and praise is to Him"
              </p>
              <div className="flex items-center justify-center gap-2 text-rose-200 text-sm">
                <Clock size={16} />
                <span>Recite after each prayer</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(PrayerTimesWidget);
