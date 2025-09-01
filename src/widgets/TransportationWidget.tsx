import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Car, 
  Train, 
  Bus, 
  Bike, 
  MapPin, 
  Clock, 
  Navigation, 
  Zap,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Route,
  Home,
  Building,
  GraduationCap,
  ShoppingCart,
  Coffee,
  Plane
} from 'lucide-react';

interface RouteInfo {
  id: string;
  name: string;
  from: string;
  to: string;
  icon: React.ComponentType<any>;
  distance: string;
  duration: string;
  mode: 'car' | 'bus' | 'train' | 'bike' | 'walk';
  traffic: 'low' | 'medium' | 'high';
  nextDeparture?: string;
  isActive: boolean;
  category: 'work' | 'school' | 'shopping' | 'leisure' | 'travel';
}

interface TransportationWidgetProps {
  currentTime?: string;
}

const TransportationWidget: React.FC<TransportationWidgetProps> = ({ currentTime }) => {
  const [currentTime_, setCurrentTime] = useState(new Date());
  const [selectedRoute, setSelectedRoute] = useState<string>('work-home');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  // Sample route data - in real app this would come from APIs like Google Maps, transit APIs
  const routes: RouteInfo[] = [
    {
      id: 'home-office',
      name: 'Home to Office',
      from: 'Home',
      to: 'Downtown Office',
      icon: Building,
      distance: '12.5 km',
      duration: '25 min',
      mode: 'car',
      traffic: 'medium',
      nextDeparture: '8:30 AM',
      isActive: true,
      category: 'work'
    },
    {
      id: 'office-home',
      name: 'Office to Home',
      from: 'Downtown Office',
      to: 'Home',
      icon: Home,
      distance: '12.5 km',
      duration: '30 min',
      mode: 'car',
      traffic: 'high',
      nextDeparture: '5:45 PM',
      isActive: false,
      category: 'work'
    },
    {
      id: 'home-school',
      name: 'Home to School',
      from: 'Home',
      to: 'University Campus',
      icon: GraduationCap,
      distance: '8.2 km',
      duration: '35 min',
      mode: 'bus',
      traffic: 'low',
      nextDeparture: '7:15 AM',
      isActive: false,
      category: 'school'
    },
    {
      id: 'home-mall',
      name: 'Home to Shopping Mall',
      from: 'Home',
      to: 'City Center Mall',
      icon: ShoppingCart,
      distance: '6.8 km',
      duration: '15 min',
      mode: 'car',
      traffic: 'low',
      nextDeparture: '2:00 PM',
      isActive: false,
      category: 'shopping'
    },
    {
      id: 'home-airport',
      name: 'Home to Airport',
      from: 'Home',
      to: 'International Airport',
      icon: Plane,
      distance: '45.2 km',
      duration: '50 min',
      mode: 'train',
      traffic: 'medium',
      nextDeparture: '6:00 AM',
      isActive: false,
      category: 'travel'
    }
  ];

  const currentRoute = routes.find(route => route.id === selectedRoute) || routes[0];

  // Get transport mode icon
  const getTransportIcon = (mode: string) => {
    switch (mode) {
      case 'car': return Car;
      case 'bus': return Bus;
      case 'train': return Train;
      case 'bike': return Bike;
      default: return Car;
    }
  };

  // Get traffic color
  const getTrafficColor = (traffic: string) => {
    switch (traffic) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  // Get traffic status
  const getTrafficStatus = (traffic: string) => {
    switch (traffic) {
      case 'low': return 'Light Traffic';
      case 'medium': return 'Moderate Traffic';
      case 'high': return 'Heavy Traffic';
      default: return 'Unknown';
    }
  };

  // Get category color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'work': return 'from-blue-500/20 to-indigo-500/20';
      case 'school': return 'from-green-500/20 to-emerald-500/20';
      case 'shopping': return 'from-purple-500/20 to-pink-500/20';
      case 'leisure': return 'from-orange-500/20 to-red-500/20';
      case 'travel': return 'from-cyan-500/20 to-teal-500/20';
      default: return 'from-gray-500/20 to-gray-400/20';
    }
  };

  // Get next departure time status
  const getDepartureStatus = (nextDeparture: string) => {
    const now = new Date();
    const departure = new Date();
    const [time, period] = nextDeparture.split(' ');
    const [hours, minutes] = time.split(':').map(Number);
    
    departure.setHours(period === 'PM' && hours !== 12 ? hours + 12 : hours);
    departure.setMinutes(minutes);
    departure.setSeconds(0);
    
    const diffMs = departure.getTime() - now.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins <= 0) return { status: 'missed', text: 'Missed', color: 'text-red-400' };
    if (diffMins <= 15) return { status: 'urgent', text: `${diffMins}m left`, color: 'text-orange-400' };
    if (diffMins <= 60) return { status: 'soon', text: `${diffMins}m left`, color: 'text-yellow-400' };
    return { status: 'later', text: `${Math.floor(diffMins / 60)}h ${diffMins % 60}m`, color: 'text-green-400' };
  };

  if (!mounted) {
    return (
      <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl">
        <CardContent className="text-center p-8">
          <div className="text-white text-xl">Loading Transportation...</div>
        </CardContent>
      </Card>
    );
  }

  const departureStatus = currentRoute.nextDeparture ? getDepartureStatus(currentRoute.nextDeparture) : null;
  const TransportIcon = getTransportIcon(currentRoute.mode);
  const RouteIcon = currentRoute.icon;

  return (
    <Card className="bg-gradient-to-br from-slate-900/20 to-gray-900/20 border-gray-500/30 backdrop-blur-2xl animate-slide-up overflow-hidden relative shadow-2xl shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all duration-700">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Moving transport lines */}
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full">
            <defs>
              <pattern id="transport-lines" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M0,50 Q25,25 50,50 T100,50" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.3" className="text-indigo-400">
                  <animate attributeName="stroke-dasharray" values="0,20;20,0;0,20" dur="3s" repeatCount="indefinite"/>
                </path>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#transport-lines)" />
          </svg>
        </div>

        {/* Floating route indicators */}
        <div className="absolute top-4 right-4 w-8 h-8 bg-gradient-to-r from-blue-400/20 to-indigo-400/20 rounded-full animate-pulse"></div>
        <div className="absolute bottom-8 left-8 w-6 h-6 bg-gradient-to-r from-green-400/20 to-emerald-400/20 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-4 w-4 h-4 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full animate-pulse delay-500"></div>
      </div>

      <CardHeader className="relative z-10">
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <div className="relative group">
            <Route className="text-indigo-400 animate-pulse filter drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]" size={36} />
            <div className="absolute inset-0 text-indigo-400 animate-ping opacity-30 group-hover:opacity-50 transition-opacity">
              <Route size={36} />
            </div>
            <div className="absolute -inset-2 bg-indigo-400/20 rounded-full blur-xl animate-pulse"></div>
          </div>
          <span className="bg-gradient-to-r from-white via-indigo-100 to-purple-100 bg-clip-text text-transparent font-black tracking-tight">
            Transportation Hub
          </span>
          <div className="ml-auto px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-bold shadow-xl border border-white/20 backdrop-blur-sm hover:scale-105 transition-transform duration-300">
            <Navigation className="mr-2 inline-block animate-pulse" size={16} />
            Active Routes
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10 space-y-8">
        {/* Route Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {routes.map((route) => {
            const isSelected = route.id === selectedRoute;
            const categoryColor = getCategoryColor(route.category);
            
            return (
              <div
                key={route.id}
                onClick={() => setSelectedRoute(route.id)}
                className={`relative group cursor-pointer transition-all duration-300 ${
                  isSelected ? 'scale-105' : 'hover:scale-102'
                }`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${categoryColor} rounded-2xl blur-lg ${
                  isSelected ? 'animate-pulse-slow' : ''
                }`}></div>
                <div className={`relative p-4 rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
                  isSelected 
                    ? 'border-indigo-400/60 bg-indigo-900/40 shadow-xl shadow-indigo-500/20' 
                    : 'border-gray-500/30 bg-gray-800/40 hover:border-gray-400/50'
                }`}>
                  <div className="flex items-center gap-3 mb-2">
                    <route.icon className={`${isSelected ? 'text-indigo-300' : 'text-gray-300'} transition-colors`} size={20} />
                    <div className={`font-bold text-sm ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                      {route.name}
                    </div>
                  </div>
                  <div className={`text-xs ${isSelected ? 'text-indigo-200' : 'text-gray-400'}`}>
                    {route.from} → {route.to}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div className={`text-xs font-mono ${isSelected ? 'text-indigo-300' : 'text-gray-500'}`}>
                      {route.duration}
                    </div>
                    {route.isActive && (
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Current Route Details */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-3xl blur-xl animate-pulse-slow"></div>
          <div className="relative bg-gradient-to-br from-gray-800/60 to-gray-900/70 rounded-3xl p-8 border border-indigo-400/30 backdrop-blur-xl shadow-2xl">
            {/* Route Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <RouteIcon className="text-indigo-300 filter drop-shadow-lg" size={32} />
                  <div className="absolute -bottom-1 -right-1 bg-indigo-500 rounded-full p-1">
                    <TransportIcon className="text-white" size={16} />
                  </div>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white">{currentRoute.name}</h3>
                  <p className="text-indigo-200 capitalize">{currentRoute.category} • {currentRoute.mode.toUpperCase()}</p>
                </div>
              </div>
              {currentRoute.isActive && (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-500/20 border border-green-400/30 rounded-full">
                  <CheckCircle className="text-green-400" size={16} />
                  <span className="text-green-300 text-sm font-bold">Active</span>
                </div>
              )}
            </div>

            {/* Route Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Distance & Duration */}
              <div className="bg-gray-700/30 rounded-2xl p-4 border border-gray-600/30">
                <div className="flex items-center gap-3 mb-3">
                  <MapPin className="text-blue-400" size={20} />
                  <span className="text-white font-bold">Route Info</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Distance:</span>
                    <span className="text-blue-300 font-mono">{currentRoute.distance}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 text-sm">Duration:</span>
                    <span className="text-blue-300 font-mono">{currentRoute.duration}</span>
                  </div>
                </div>
              </div>

              {/* Traffic Status */}
              <div className="bg-gray-700/30 rounded-2xl p-4 border border-gray-600/30">
                <div className="flex items-center gap-3 mb-3">
                  <AlertTriangle className={getTrafficColor(currentRoute.traffic)} size={20} />
                  <span className="text-white font-bold">Traffic</span>
                </div>
                <div className="text-center">
                  <div className={`${getTrafficColor(currentRoute.traffic)} font-bold text-lg`}>
                    {getTrafficStatus(currentRoute.traffic)}
                  </div>
                  <div className="text-gray-400 text-sm mt-1">
                    Live updates
                  </div>
                </div>
              </div>

              {/* Next Departure */}
              <div className="bg-gray-700/30 rounded-2xl p-4 border border-gray-600/30">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="text-yellow-400" size={20} />
                  <span className="text-white font-bold">Departure</span>
                </div>
                {departureStatus ? (
                  <div className="text-center">
                    <div className="text-white font-mono text-lg">
                      {currentRoute.nextDeparture}
                    </div>
                    <div className={`${departureStatus.color} font-bold text-sm`}>
                      {departureStatus.text}
                    </div>
                  </div>
                ) : (
                  <div className="text-center text-gray-400 text-sm">
                    No scheduled time
                  </div>
                )}
              </div>
            </div>

            {/* Route Visualization */}
            <div className="relative bg-gray-800/40 rounded-2xl p-6 border border-gray-600/30">
              <h4 className="text-white font-bold mb-4 flex items-center gap-2">
                <Route className="text-indigo-400" size={20} />
                Route Overview
              </h4>
              <div className="flex items-center justify-between relative">
                {/* From Point */}
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-green-400 rounded-full animate-pulse mb-2"></div>
                  <div className="text-green-300 font-bold text-sm text-center">
                    {currentRoute.from}
                  </div>
                </div>

                {/* Route Line */}
                <div className="flex-1 relative mx-8">
                  <div className="h-0.5 bg-gradient-to-r from-green-400 via-indigo-400 to-red-400 relative">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <TransportIcon className="text-indigo-300 bg-gray-800 p-1 rounded-full" size={24} />
                    </div>
                  </div>
                  {/* Progress indicator based on time */}
                  <div 
                    className="absolute top-1/2 transform -translate-y-1/2 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"
                    style={{ left: '30%' }}
                  ></div>
                </div>

                {/* To Point */}
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-red-400 rounded-full mb-2"></div>
                  <div className="text-red-300 font-bold text-sm text-center">
                    {currentRoute.to}
                  </div>
                </div>
              </div>

              {/* Additional Route Info */}
              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="text-gray-400" size={16} />
                  <span className="text-gray-300">Daily Route</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="text-yellow-400" size={16} />
                  <span className="text-gray-300">Real-time Updates</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border border-blue-400/30 rounded-xl p-4 text-center hover:border-blue-400/60 transition-all duration-300 group">
            <Navigation className="text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" size={24} />
            <div className="text-white font-bold text-sm">Navigate</div>
          </button>
          
          <button className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 border border-green-400/30 rounded-xl p-4 text-center hover:border-green-400/60 transition-all duration-300 group">
            <Clock className="text-green-400 mx-auto mb-2 group-hover:scale-110 transition-transform" size={24} />
            <div className="text-white font-bold text-sm">Schedule</div>
          </button>
          
          <button className="bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-400/30 rounded-xl p-4 text-center hover:border-purple-400/60 transition-all duration-300 group">
            <AlertTriangle className="text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" size={24} />
            <div className="text-white font-bold text-sm">Alerts</div>
          </button>
          
          <button className="bg-gradient-to-r from-orange-600/20 to-red-600/20 border border-orange-400/30 rounded-xl p-4 text-center hover:border-orange-400/60 transition-all duration-300 group">
            <Coffee className="text-orange-400 mx-auto mb-2 group-hover:scale-110 transition-transform" size={24} />
            <div className="text-white font-bold text-sm">Stops</div>
          </button>
        </div>
      </CardContent>
    </Card>
  );
};

export default React.memo(TransportationWidget);
