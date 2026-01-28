import React from 'react';
import { Card } from './ui/card';
import { User, Mail, MessageSquare, TrendingUp } from 'lucide-react';

const DashboardWelcome = ({ userName = "John", onPromptClick }) => {
  const promptCards = [
    {
      id: 1,
      title: "Find existing drugs that could treat Alzheimer's disease",
      icon: User,
      iconColor: "text-gray-600"
    },
    {
      id: 2,
      title: "What drugs could be repurposed for rare autoimmune disorders?",
      icon: Mail,
      iconColor: "text-gray-600"
    },
    {
      id: 3,
      title: "Identify FDA-approved drugs with anti-inflammatory properties",
      icon: MessageSquare,
      iconColor: "text-gray-600"
    },
    {
      id: 4,
      title: "Search for drugs targeting specific protein pathways in cancer",
      icon: TrendingUp,
      iconColor: "text-gray-600"
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-8 py-12">
      {/* Main Heading */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-semibold mb-3">
          <span className="text-gray-900">Hi there, </span>
          <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            {userName}
          </span>
        </h1>
        <h2 className="text-4xl font-normal text-gray-900 mb-2">
          What would <span className="bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent font-semibold">like to know?</span>
        </h2>
        <p className="text-sm text-gray-500 mt-4">
          Use one of the most common prompts below or use your own to begin
        </p>
      </div>

      {/* Refresh Prompts Button */}
      <div className="mb-8">
        <button className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2" />
          </svg>
          Refresh Prompts
        </button>
      </div>

      {/* Prompt Cards Grid */}
      <div className="w-full max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {promptCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <Card
                key={card.id}
                className="p-5 cursor-pointer transition-all duration-200 hover:shadow-md hover:border-gray-300 border border-gray-200 bg-white rounded-xl group"
                onClick={() => onPromptClick && onPromptClick(card.title)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-0.5">
                    <IconComponent className={`w-5 h-5 ${card.iconColor}`} />
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed flex-1">
                    {card.title}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardWelcome;
