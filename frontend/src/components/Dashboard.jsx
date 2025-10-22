import React, { useState } from 'react';
import { Plus, LayoutGrid, Search, Mic, Send, FileText, Menu, Paperclip, ChevronRight, Mail, Youtube, Code, Image as ImageIcon, Bot, MessageSquare, Compass, Calendar, Link, Users, Settings, User } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { aiAgents } from '../mock';

const iconComponents = {
  mail: Mail,
  youtube: Youtube,
  code: Code,
  image: ImageIcon
};

const Dashboard = () => {
  const [message, setMessage] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [activeItem, setActiveItem] = useState('chat');

  const handleAgentClick = (agent) => {
    setSelectedAgent(agent);
    setMessage(`Start conversation with ${agent.title}`);
    setTimeout(() => setMessage(''), 2000);
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      // Simulate sending message
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleItemClick = (itemId) => {
    setActiveItem(itemId);
    console.log('Sidebar item clicked:', itemId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/20">
      {/* Full Page Container */}
      <div className="bg-white/40 backdrop-blur-2xl min-h-screen flex relative overflow-hidden">
          {/* Gradient Background */}
          <div className="absolute top-0 left-0 right-0 h-full pointer-events-none">
            <div className="absolute inset-0 bg-gradient-to-b from-blue-200/50 via-purple-100/30 via-pink-50/15 to-transparent" style={{ maskImage: 'linear-gradient(to bottom, black 0%, black 30%, transparent 70%)', WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 30%, transparent 70%)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-100/40 via-purple-50/20 to-transparent opacity-60"></div>
          </div>

        {/* Integrated Sidebar */}
        <div className="relative z-10 w-20 flex-shrink-0 flex flex-col items-center py-6 border-r border-white/30">
            {/* Top Section */}
            <div className="flex flex-col gap-4 mb-auto">
              <button
                onClick={() => handleItemClick('new')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="New Chat"
              >
                <Plus className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => handleItemClick('projects')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="Projects"
              >
                <LayoutGrid className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => handleItemClick('profile')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="GPT-4o"
              >
                <Bot className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => handleItemClick('chat')}
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30 ${activeItem === 'chat' ? 'bg-white/30' : ''}`}
                title="Chat"
              >
                <MessageSquare className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => handleItemClick('discover')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="Discover"
              >
                <Compass className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => handleItemClick('calendar')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="Calendar"
              >
                <Calendar className="w-5 h-5 text-gray-600" />
              </button>
              
              <button
                onClick={() => handleItemClick('link')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="Links"
              >
                <Link className="w-5 h-5 text-gray-600" />
              </button>
              
              <div className="flex flex-col items-center">
                <button
                  onClick={() => handleItemClick('teams')}
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                  title="Teams"
                >
                  <Users className="w-5 h-5 text-gray-600" />
                </button>
                <Badge className="mt-1 text-[10px] px-2 py-0 bg-gray-900 hover:bg-gray-900">
                  Teams
                </Badge>
              </div>
            </div>

            {/* Bottom Section */}
            <div className="flex flex-col gap-4 mt-auto">
              <button
                onClick={() => handleItemClick('settings')}
                className="w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-200 hover:bg-white/30"
                title="Settings"
              >
                <Settings className="w-5 h-5 text-gray-600" />
              </button>
              
              {/* User Avatar */}
              <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mt-4">
                <User className="w-6 h-6 text-gray-500" />
              </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Top Header */}
          <div className="relative z-10 flex items-center justify-end px-8 py-5 border-b border-white/30">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-16 py-2 bg-white/40 backdrop-blur-md border border-white/30 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-white/50 w-80 transition-all duration-200"
                />
                <kbd className="absolute right-3 top-1/2 transform -translate-y-1/2 px-2 py-0.5 bg-white/50 border border-white/30 rounded text-xs text-gray-600">⌘ K</kbd>
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-start px-8 pt-20">
            {/* Robot Icon */}
            <div className="mb-6">
              <Bot className="w-16 h-16 text-gray-700" strokeWidth={1.5} />
            </div>

            {/* Heading */}
            <h1 className="text-4xl font-bold text-gray-900 mb-3">Hey, I'm Entropy.</h1>
            <p className="text-xl text-gray-500 mb-16">How can I help you today?</p>

            {/* AI Agents Section */}
            <div className="w-full max-w-3xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-medium text-gray-700">Your AI agents</h2>
                <button className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200">
                  <span>All agents</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Agent Cards Grid */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {aiAgents.map((agent) => {
                  const IconComponent = iconComponents[agent.icon];
                  return (
                    <Card
                      key={agent.id}
                      className="p-5 cursor-pointer transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border border-white/60 bg-white/30 backdrop-blur-xl hover:bg-white/40 hover:border-white/70"
                      onClick={() => handleAgentClick(agent)}
                    >
                      <div className="flex items-start gap-4">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm"
                          style={{ backgroundColor: agent.iconColor }}
                        >
                          <IconComponent className="w-6 h-6" style={{ color: agent.iconForeground }} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-base font-semibold text-gray-900 mb-2">{agent.title}</h3>
                          <p className="text-sm text-gray-600 leading-relaxed">{agent.description}</p>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Input Area */}
          <div className="relative z-10 px-8 pb-6">
            <div className="max-w-3xl mx-auto">
              {/* Input Field */}
              <div className="bg-white/40 backdrop-blur-lg rounded-2xl p-4 mb-3 border border-white/40 shadow-lg">
                <div className="flex items-center gap-3">
                  <span className="text-gray-400 text-sm">/</span>
                  <input
                    type="text"
                    placeholder="How can I help you today"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 bg-transparent border-none outline-none text-gray-700 placeholder-gray-400"
                  />
                  <button className="w-9 h-9 rounded-lg hover:bg-gray-200 flex items-center justify-center transition-all duration-200">
                    <Mic className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    className="w-9 h-9 rounded-lg bg-gray-900 hover:bg-gray-800 flex items-center justify-center transition-all duration-200"
                  >
                    <Send className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center justify-between">
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-all duration-200">
                  <FileText className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">My Prompts</span>
                </button>
                <div className="flex items-center gap-2">
                  <button className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-all duration-200">
                    <Menu className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-all duration-200">
                    <Paperclip className="w-5 h-5 text-gray-600" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;