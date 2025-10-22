import React from 'react';
import { Plus, LayoutGrid, Bot, MessageSquare, Compass, Calendar, Link, Users, Settings, User } from 'lucide-react';
import { Badge } from './ui/badge';

const iconMap = {
  'plus': Plus,
  'layout-grid': LayoutGrid,
  'bot': Bot,
  'message-square': MessageSquare,
  'compass': Compass,
  'calendar': Calendar,
  'link': Link,
  'users': Users,
  'settings': Settings
};

const Sidebar = ({ items, activeItem, onItemClick }) => {
  return (
    <div className="fixed left-4 top-4 bottom-4 w-20 bg-white rounded-2xl shadow-sm flex flex-col items-center py-6 z-10">
      {/* Top Section */}
      <div className="flex flex-col gap-4 mb-auto">
        {items.slice(0, 8).map((item, index) => {
          const Icon = iconMap[item.icon];
          const isActive = activeItem === item.id;
          const isTeams = item.id === 'teams';
          const isProfile = item.id === 'profile';
          
          return (
            <div key={item.id} className="relative flex flex-col items-center">
              <button
                onClick={() => onItemClick(item.id)}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-gray-100 ${
                  isActive ? 'bg-gray-100' : ''
                } ${isTeams ? 'relative' : ''}`}
                title={item.label}
              >
                <Icon className="w-5 h-5 text-gray-600" />
                {isProfile && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-[8px] font-bold">4</span>
                  </div>
                )}
              </button>
              {isTeams && (
                <Badge className="mt-1 text-[10px] px-2 py-0 bg-gray-900 hover:bg-gray-900">
                  Teams
                </Badge>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Section - Settings */}
      <div className="flex flex-col gap-4 mt-auto">
        {items.slice(8).map((item) => {
          const Icon = iconMap[item.icon];
          const isActive = activeItem === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onItemClick(item.id)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-gray-100 ${
                isActive ? 'bg-gray-100' : ''
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 text-gray-600" />
            </button>
          );
        })}
        
        {/* User Avatar */}
        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mt-4">
          <User className="w-6 h-6 text-gray-500" />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;