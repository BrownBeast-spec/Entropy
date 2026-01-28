import React from 'react';
import { ChevronLeft, Grid3x3, Compass, Bookmark, BarChart3, Settings, Sparkles, Home, ChevronRight, Search, Clock, FileText, MessagesSquare, Plus } from 'lucide-react';

const LeftNav = ({ activeItem, onItemClick, recentPrompts = [], onCollapse, onPromptClick, onNewChat }) => {
  const navItems = [
    { id: 'new-chat', label: 'New Chat', icon: Plus, action: 'newChat' },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'library', label: 'Library', icon: BarChart3 },
    { id: 'files', label: 'Files', icon: FileText }
  ];

  return (
    <div className="w-[168px] bg-white/95 backdrop-blur-sm flex flex-col border-r border-gray-200/50 shadow-sm" style={{ height: '100vh' }}>
      {/* Header with Logo */}
      <div className="px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-md flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" />
              <path d="M2 17L12 22L22 17V12L12 17L2 12V17Z" opacity="0.7" />
            </svg>
          </div>
          <h1 className="text-sm font-medium text-gray-900">Entropy</h1>
        </div>
        <button 
          onClick={() => {
            console.log('Collapse button clicked');
            if (onCollapse) {
              onCollapse();
            }
          }}
          className="p-1 hover:bg-gray-100 rounded transition-all duration-200"
          type="button"
        >
          <div className="w-5 h-5 border-2 border-gray-400 rounded" />
        </button>
      </div>

      {/* Search Input */}
      <div className="px-3 mb-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search chat" 
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-purple-300 focus:border-transparent"
          />
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-3">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.action === 'newChat' && onNewChat) {
                    onNewChat();
                  } else {
                    onItemClick(item.id);
                  }
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md transition-all duration-200 text-xs group ${
                  isActive
                    ? 'bg-gray-100 text-gray-900 font-medium'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" strokeWidth={1.5} />
                <span className="font-normal">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Recent Chats */}
        {recentPrompts.length > 0 && (
          <div className="mt-6">
            <h3 className="px-1 mb-2 text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
              RECENT CHATS
            </h3>
            <div className="space-y-0.5">
              {recentPrompts.slice(0, 3).map((prompt, index) => (
                <button
                  key={index}
                  onClick={() => onPromptClick && onPromptClick(prompt)}
                  title={prompt}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-gray-700 hover:bg-gray-50 hover:text-gray-900 text-left transition-all duration-200 group"
                >
                  <MessagesSquare className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                  <span className="truncate font-normal text-xs">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Upgrade Section */}
      <div className="px-3 mb-3">
        <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="bg-gradient-to-br from-purple-600 to-pink-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
              PRO
            </div>
          </div>
          <p className="text-[11px] text-gray-700 mb-2 leading-relaxed">
            Upgrade for limit uploads, smarter AI, and more Pro Search.
          </p>
          <button className="w-full bg-transparent border border-gray-800 text-gray-800 text-xs font-medium py-1.5 rounded-md hover:bg-gray-800 hover:text-white transition-all duration-200 flex items-center justify-between px-3">
            <span>Learn More</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

    </div>
  );
};

export default LeftNav;
