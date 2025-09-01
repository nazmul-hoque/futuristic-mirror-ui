import React from 'react';
import { Calendar, Heart, Cloud, Camera, Sparkles, Shield, Zap, Brain } from 'lucide-react';
import { WidgetType } from '../types';

interface WelcomeWidgetProps {
  onNavigate: (widget: WidgetType) => void;
}

const WelcomeWidget: React.FC<WelcomeWidgetProps> = ({ onNavigate }) => {
  return (
    <div className="relative">
      {/* Main Welcome Container */}
      <div className="relative bg-gradient-to-br from-slate-800/40 to-purple-900/30 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl shadow-purple-500/20 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Floating orbs */}
          <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-24 h-24 bg-gradient-to-r from-pink-500/15 to-blue-500/15 rounded-full blur-xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full blur-lg animate-pulse delay-2000"></div>
          
          {/* Animated particles */}
          <div className="absolute top-8 right-20 w-2 h-2 bg-blue-400/40 rounded-full animate-ping"></div>
          <div className="absolute top-16 left-20 w-1 h-1 bg-purple-400/50 rounded-full animate-ping delay-300"></div>
          <div className="absolute bottom-12 left-32 w-1.5 h-1.5 bg-pink-400/40 rounded-full animate-ping delay-700"></div>
          <div className="absolute bottom-20 right-24 w-1 h-1 bg-blue-400/50 rounded-full animate-ping delay-1000"></div>
        </div>

        {/* Header Section */}
        <div className="relative p-8 text-center">
          {/* Welcome Title */}
          <div className="mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="relative">
                <Sparkles className="text-yellow-400 animate-pulse" size={48} />
                <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-xl animate-pulse"></div>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 tracking-tight">
                Welcome
              </h1>
              <div className="relative">
                <Sparkles className="text-yellow-400 animate-pulse" size={48} />
                <div className="absolute inset-0 bg-yellow-400/20 rounded-full blur-xl animate-pulse delay-500"></div>
              </div>
            </div>
            
            <p className="text-2xl text-transparent bg-clip-text bg-gradient-to-r from-gray-200 to-gray-400 font-light mb-4">
              to your MindSpace Mirror
            </p>
            
            <div className="flex items-center justify-center gap-3 text-gray-400 text-sm">
              <div className="w-12 h-px bg-gradient-to-r from-transparent to-gray-400"></div>
              <Brain className="w-5 h-5 text-purple-400" />
              <span>Where Intelligence Meets Reflection</span>
              <Zap className="w-5 h-5 text-blue-400" />
              <div className="w-12 h-px bg-gradient-to-l from-transparent to-gray-400"></div>
            </div>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 group hover:bg-white/10 transition-all duration-300">
              <div className="flex items-center justify-center mb-3">
                <div className="p-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full">
                  <Brain className="w-6 h-6 text-blue-400" />
                </div>
              </div>
              <h3 className="text-white font-semibold mb-2">AI-Powered</h3>
              <p className="text-gray-400 text-sm">Smart analysis and personalized insights</p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 group hover:bg-white/10 transition-all duration-300">
              <div className="flex items-center justify-center mb-3">
                <div className="p-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-full">
                  <Heart className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <h3 className="text-white font-semibold mb-2">Wellness Focus</h3>
              <p className="text-gray-400 text-sm">Mood tracking and mindfulness features</p>
            </div>
            
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 group hover:bg-white/10 transition-all duration-300">
              <div className="flex items-center justify-center mb-3">
                <div className="p-3 bg-gradient-to-r from-pink-500/20 to-blue-500/20 rounded-full">
                  <Zap className="w-6 h-6 text-pink-400" />
                </div>
              </div>
              <h3 className="text-white font-semibold mb-2">Real-Time</h3>
              <p className="text-gray-400 text-sm">Live updates and instant feedback</p>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <div className="relative px-8 pb-8">
          <div className="bg-gradient-to-r from-white/5 to-white/2 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
            {/* Simple Navigation Grid */}
            <div className="flex justify-center gap-6">
              {[
                { 
                  icon: Calendar, 
                  label: 'Schedule',
                  color: 'from-blue-500 to-cyan-500',
                  onClick: () => onNavigate('calendar') 
                },
                { 
                  icon: Cloud, 
                  label: 'Weather',
                  color: 'from-cyan-500 to-blue-500',
                  onClick: () => onNavigate('weather') 
                },
                { 
                  icon: Heart, 
                  label: 'Mood',
                  color: 'from-pink-500 to-rose-500',
                  onClick: () => onNavigate('mood') 
                },
                { 
                  icon: Camera, 
                  label: 'Style',
                  color: 'from-purple-500 to-pink-500',
                  onClick: () => onNavigate('outfit_preview') 
                },
                { 
                  icon: Shield, 
                  label: 'Security',
                  color: 'from-red-500 to-orange-500',
                  onClick: () => onNavigate('security_cameras') 
                }
              ].map(({ icon: Icon, label, color, onClick }) => (
                <button
                  key={label}
                  onClick={onClick}
                  className={`group p-4 bg-gradient-to-r ${color} rounded-xl hover:scale-110 transition-all duration-300 shadow-lg hover:shadow-xl`}
                  title={label}
                >
                  <Icon size={24} className="text-white" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Ambient lighting overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 rounded-3xl pointer-events-none"></div>
      </div>
    </div>
  );
};

export default WelcomeWidget;
