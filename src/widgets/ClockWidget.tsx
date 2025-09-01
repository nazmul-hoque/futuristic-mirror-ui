import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Clock, Sun, Moon, Sunrise, Sunset, Zap, Star } from 'lucide-react';

interface ClockWidgetProps {
  currentTime: string;
}

const ClockWidget: React.FC<ClockWidgetProps> = ({ currentTime }) => {
  const [time, setTime] = useState(new Date());
  const [mounted, setMounted] = useState(false);

  // Calculate time values
  const hours = time.getHours();
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();
  const isAM = hours < 12;
  const displayHours = hours % 12 || 12;
  


  useEffect(() => {
    setMounted(true);
    // Set initial time immediately
    setTime(new Date());
    
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Debug: log the current time values
  useEffect(() => {
    console.log('Clock Widget - Time:', {
      hours,
      minutes,
      seconds,
      displayHours,
      isAM,
      timeString: time.toLocaleTimeString()
    });
  }, [hours, minutes, seconds, displayHours, isAM, time]);

  if (!mounted) {
    return (
      <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl">
        <CardContent className="text-center p-8">
          <div className="text-white text-xl">Loading Clock...</div>
        </CardContent>
      </Card>
    );
  }

  // Time period styling
  const getTimeOfDayInfo = () => {
    if (hours >= 6 && hours < 12) {
      return { period: 'Morning', icon: Sunrise, color: 'from-yellow-400 to-orange-400', emoji: '🌅' };
    } else if (hours >= 12 && hours < 18) {
      return { period: 'Afternoon', icon: Sun, color: 'from-blue-400 to-cyan-400', emoji: '☀️' };
    } else if (hours >= 18 && hours < 22) {
      return { period: 'Evening', icon: Sunset, color: 'from-orange-400 to-red-400', emoji: '🌇' };
    } else {
      return { period: 'Night', icon: Moon, color: 'from-indigo-400 to-purple-400', emoji: '🌙' };
    }
  };

  const timeInfo = getTimeOfDayInfo();
  const TimeIcon = timeInfo.icon;

  return (
    <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl animate-slide-up overflow-hidden relative shadow-2xl shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all duration-700">
      {/* Advanced animated background patterns */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Floating orbs */}
        <div className="absolute -top-8 -left-8 w-32 h-32 bg-gradient-to-r from-blue-400/15 to-purple-400/15 rounded-full animate-float blur-sm"></div>
        <div className="absolute top-1/4 -right-12 w-40 h-40 bg-gradient-to-r from-indigo-400/15 to-cyan-400/15 rounded-full animate-float-delayed blur-sm"></div>
        <div className="absolute -bottom-12 left-1/4 w-36 h-36 bg-gradient-to-r from-purple-400/15 to-pink-400/15 rounded-full animate-float-slow blur-sm"></div>
        
        {/* Dynamic grid pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-scan-line"></div>
          <svg className="w-full h-full">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.3"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" className="text-white/20" />
          </svg>
        </div>

        {/* Pulse rings */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-96 h-96 border border-indigo-400/20 rounded-full animate-ping-slow"></div>
          <div className="absolute inset-4 border border-purple-400/15 rounded-full animate-ping-slower"></div>
          <div className="absolute inset-8 border border-cyan-400/10 rounded-full animate-ping-slowest"></div>
        </div>
      </div>

      <CardHeader className="relative z-10">
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <div className="relative group">
            <Clock className="text-indigo-400 animate-pulse filter drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]" size={36} />
            <div className="absolute inset-0 text-indigo-400 animate-ping opacity-30 group-hover:opacity-50 transition-opacity">
              <Clock size={36} />
            </div>
            <div className="absolute -inset-2 bg-indigo-400/20 rounded-full blur-xl animate-pulse"></div>
          </div>
          <span className="bg-gradient-to-r from-white via-indigo-100 to-purple-100 bg-clip-text text-transparent font-black tracking-tight">
            Quantum Clock
          </span>
          <div className={`ml-auto px-4 py-2 rounded-full bg-gradient-to-r ${timeInfo.color} text-white text-sm font-bold shadow-xl shadow-current/30 border border-white/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300`}>
            <span className="mr-2 text-base animate-bounce">{timeInfo.emoji}</span>
            {timeInfo.period}
            <Zap className="ml-2 inline-block animate-pulse" size={14} />
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="text-center relative z-10 space-y-10">
        {/* Enhanced Digital Clock Display */}
        <div className="relative group">
          {/* Neon glow backdrop */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/20 to-purple-500/20 rounded-3xl blur-2xl scale-110 animate-pulse-glow"></div>
          
          <div className="relative bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-xl rounded-3xl border border-indigo-400/30 p-8 shadow-2xl shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all duration-500 hover:scale-[1.02]">
            {/* Cyber-style digital display */}
            <div className="relative overflow-hidden">
              {/* Main time display with guaranteed visibility */}
              <div className="text-8xl font-black font-mono text-white mb-3 tracking-wider relative drop-shadow-lg">
                {/* Scan line effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent w-full h-2 animate-pulse opacity-30"></div>
                
                <span className="inline-block hover:scale-110 transition-transform duration-300 cursor-default relative text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                  {String(displayHours).padStart(2, '0')}
                </span>
                <span className="text-indigo-400 animate-pulse mx-3 relative drop-shadow-[0_0_10px_rgba(99,102,241,0.8)]">
                  :
                </span>
                <span className="inline-block hover:scale-110 transition-transform duration-300 cursor-default delay-100 relative text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                  {String(minutes).padStart(2, '0')}
                </span>
                <span className="text-indigo-400 animate-pulse mx-3 relative drop-shadow-[0_0_10px_rgba(99,102,241,0.8)]">
                  :
                </span>
                <span className="inline-block hover:scale-110 transition-transform duration-300 cursor-default delay-200 text-6xl relative text-red-300 drop-shadow-[0_0_10px_rgba(248,113,113,0.8)]">
                  {String(seconds).padStart(2, '0')}
                </span>
              </div>
              
              {/* Gradient overlay for enhanced effect */}
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/10 to-transparent pointer-events-none"></div>
              
              {/* Enhanced AM/PM indicator */}
              <div className="relative mt-4">
                <div className="text-3xl font-black text-indigo-300 tracking-[0.3em] relative drop-shadow-lg">
                  {isAM ? 'AM' : 'PM'}
                </div>
                
                {/* Milliseconds display */}
                <div className="text-lg font-mono text-gray-300 mt-2 tracking-wider drop-shadow-md">
                  .{String(time.getMilliseconds()).padStart(3, '0')}
                </div>
              </div>
            </div>
            
            {/* Enhanced glowing underline with wave effect */}
            <div className="mt-6 relative h-2 overflow-hidden rounded-full">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-400 to-transparent rounded-full shadow-lg shadow-indigo-400/50"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400/0 via-purple-400/60 to-purple-400/0 rounded-full animate-wave"></div>
            </div>
          </div>
        </div>



        {/* Enhanced Date Display with futuristic design */}
        <div className="relative group">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-3xl blur-xl animate-pulse-slow"></div>
          <div className="relative bg-gradient-to-br from-gray-800/60 via-gray-700/50 to-gray-900/70 rounded-3xl p-8 border border-purple-400/30 backdrop-blur-xl shadow-2xl shadow-purple-500/20 hover:shadow-purple-500/40 transition-all duration-500 hover:scale-[1.02]">
            {/* Date header with icon */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <Star className="text-purple-400 animate-pulse" size={24} />
              <div className="text-3xl font-black text-white tracking-wide">
                {time.toLocaleDateString('en-US', { 
                  weekday: 'long'
                })}
              </div>
              <Star className="text-purple-400 animate-pulse" size={24} />
            </div>
            
            {/* Main date */}
            <div className="text-2xl font-bold text-white mb-3 tracking-wide">
              {time.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            
            {/* Day of year with progress bar */}
            <div className="space-y-3">
              <div className="text-lg text-purple-200">
                Day {Math.ceil((time.getTime() - new Date(time.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24))} of {time.getFullYear()}
              </div>
              
              {/* Year progress */}
              <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-1000 shadow-lg shadow-purple-400/50"
                  style={{
                    width: `${((time.getTime() - new Date(time.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24 * 365)) * 100}%`
                  }}
                ></div>
              </div>
              <div className="text-sm text-purple-300 text-center">
                {(((time.getTime() - new Date(time.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24 * 365)) * 100).toFixed(1)}% of {time.getFullYear()} complete
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Time Zone Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Time Zone Card */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-2xl blur-lg animate-pulse-slow"></div>
            <div className="relative bg-gradient-to-br from-emerald-900/40 to-teal-900/40 p-6 rounded-2xl border border-emerald-400/30 backdrop-blur-xl hover:border-emerald-400/60 transition-all duration-500 group hover:scale-105 shadow-xl shadow-emerald-500/20">
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300 filter drop-shadow-lg">🌍</div>
              <div className="text-white font-bold text-lg mb-2">Time Zone</div>
              <div className="text-emerald-200 text-sm font-mono">
                {Intl.DateTimeFormat().resolvedOptions().timeZone}
              </div>
              {/* UTC Offset */}
              <div className="text-emerald-300 text-xs mt-2 font-mono">
                UTC{time.getTimezoneOffset() <= 0 ? '+' : ''}{-time.getTimezoneOffset() / 60}
              </div>
            </div>
          </div>
          
          {/* Format Card */}
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-2xl blur-lg animate-pulse-slow delay-200"></div>
            <div className="relative bg-gradient-to-br from-blue-900/40 to-indigo-900/40 p-6 rounded-2xl border border-blue-400/30 backdrop-blur-xl hover:border-blue-400/60 transition-all duration-500 group hover:scale-105 shadow-xl shadow-blue-500/20">
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300 filter drop-shadow-lg">⏰</div>
              <div className="text-white font-bold text-lg mb-2">Format</div>
              <div className="text-blue-200 text-sm">
                12-Hour • {isAM ? 'AM' : 'PM'}
              </div>
              {/* Time format details */}
              <div className="text-blue-300 text-xs mt-2">
                Digital Display
              </div>
            </div>
          </div>
          
          {/* Performance Card */}
          <div className="relative group md:col-span-1 col-span-1">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/20 to-purple-500/20 rounded-2xl blur-lg animate-pulse-slow delay-400"></div>
            <div className="relative bg-gradient-to-br from-violet-900/40 to-purple-900/40 p-6 rounded-2xl border border-violet-400/30 backdrop-blur-xl hover:border-violet-400/60 transition-all duration-500 group hover:scale-105 shadow-xl shadow-violet-500/20">
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300 filter drop-shadow-lg">⚡</div>
              <div className="text-white font-bold text-lg mb-2">Performance</div>
              <div className="text-violet-200 text-sm">
                Real-time Updates
              </div>
              {/* Update frequency */}
              <div className="text-violet-300 text-xs mt-2">
                1000ms Precision
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Technical Info with multiple formats */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-gray-500/10 to-gray-400/10 rounded-2xl blur-lg"></div>
          <div className="relative bg-gradient-to-br from-gray-800/40 to-gray-900/60 rounded-2xl p-6 border border-gray-500/30 backdrop-blur-xl shadow-xl">
            <div className="text-center mb-4">
              <div className="text-white font-bold text-lg mb-2 flex items-center justify-center gap-2">
                <Zap className="text-yellow-400 animate-pulse" size={20} />
                Technical Details
                <Zap className="text-yellow-400 animate-pulse" size={20} />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm font-mono">
              {/* Unix Timestamp */}
              <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30">
                <div className="text-gray-400 text-xs uppercase tracking-wide mb-1">Unix Epoch</div>
                <div className="text-green-400 font-bold">{Math.floor(time.getTime() / 1000)}</div>
              </div>
              
              {/* ISO Date */}
              <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30">
                <div className="text-gray-400 text-xs uppercase tracking-wide mb-1">ISO 8601</div>
                <div className="text-blue-400 font-bold text-xs">{time.toISOString()}</div>
              </div>
              
              {/* Milliseconds since epoch */}
              <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30">
                <div className="text-gray-400 text-xs uppercase tracking-wide mb-1">Milliseconds</div>
                <div className="text-purple-400 font-bold text-xs">{time.getTime()}</div>
              </div>
              
              {/* Week of year */}
              <div className="bg-gray-700/30 rounded-lg p-3 border border-gray-600/30">
                <div className="text-gray-400 text-xs uppercase tracking-wide mb-1">Week of Year</div>
                <div className="text-orange-400 font-bold">
                  Week {Math.ceil(((time.getTime() - new Date(time.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24) + new Date(time.getFullYear(), 0, 1).getDay()) / 7)}
                </div>
              </div>
            </div>
            
            {/* Additional time info */}
            <div className="mt-4 pt-4 border-t border-gray-600/30">
              <div className="text-center text-gray-400 text-xs space-y-1">
                <div>Precision: {time.getMilliseconds()}ms • Leap Year: {(time.getFullYear() % 4 === 0 && time.getFullYear() % 100 !== 0) || (time.getFullYear() % 400 === 0) ? 'Yes' : 'No'}</div>
                <div>Quarter: Q{Math.ceil((time.getMonth() + 1) / 3)} • Days in Month: {new Date(time.getFullYear(), time.getMonth() + 1, 0).getDate()}</div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(ClockWidget);
