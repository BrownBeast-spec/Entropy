import React, { useState, useEffect } from 'react';
import { Search, Mic, Send, Menu, Paperclip, ChevronRight, Mail, Youtube, Code, Image as ImageIcon, Bot, Link, Home, Compass, BarChart3, Clock, Zap, Folder, Grid3x3, HelpCircle, Settings, Power, MessagesSquare, FileText } from 'lucide-react';
import { motion } from 'motion';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { aiAgents } from '../mock';
import MultiQuerySearchService from '../services/MultiQuerySearchService';
import ProgressTracker from './ProgressTracker';
import AgentProgressTracker from './AgentProgressTracker';
import { PromptInputBox } from './ui/ai-prompt-box';
import sessionManager from '../utils/sessionManager';
import DashboardWelcome from './DashboardWelcome';
import AnimatedLeftNav from './AnimatedLeftNav';
import SearchResults from './SearchResults';

const iconComponents = {
  mail: Mail,
  youtube: Youtube,
  code: Code,
  image: ImageIcon
};

const Dashboard = () => {
  const [message, setMessage] = useState('');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [activeItem, setActiveItem] = useState('home');
  const [searchResult, setSearchResult] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');
  const [searchProgress, setSearchProgress] = useState(null);
  const [searchService] = useState(() => new MultiQuerySearchService());
  const [sessionStats, setSessionStats] = useState(sessionManager.getStats());
  const [recentPrompts, setRecentPrompts] = useState([]);
  const [isProMode, setIsProMode] = useState(false);
  const [isFromCache, setIsFromCache] = useState(false);

  // Load session on mount
  useEffect(() => {
    console.log('[COT] CoT Session initialized:', sessionManager.getSessionContext());
    // Load recent prompts from session history
    const history = sessionManager.getHistory();
    const prompts = history.map(item => item.query).reverse().slice(0, 5);
    setRecentPrompts(prompts);
  }, []);

  const handleAgentClick = (agent) => {
    setSelectedAgent(agent);
    setMessage(`Start conversation with ${agent.title}`);
    setTimeout(() => setMessage(''), 2000);
  };

  const handleSendMessage = async () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      
      // Build Chain of Thought context for this query
      const cotContext = sessionManager.buildCoTContext(message);
      if (cotContext) {
        console.log('[COT] CoT: Using context from', cotContext.previousQueries.length, 'previous queries');
        console.log('[COT] CoT: Relationship:', cotContext.relationshipToNew);
      }
      
      setCurrentQuery(message);
      setIsSearching(true);
      setSearchResult(null);
      setIsFromCache(false);
      setSearchProgress({
        currentStage: 'decompose',
        completedStages: [],
        percentage: 0,
        details: {},
        stageSummaries: {},
        cotContext: cotContext // Pass CoT context to progress tracker
      });
      
      try {
        // Progress callback for service
        const onProgress = (progressData) => {
          setSearchProgress(prev => ({ ...prev, ...progressData }));
        };
        
        // Process with CoT context and model selection
        const result = await searchService.process(message, onProgress, cotContext, isProMode);
        
        // Add to session history
        sessionManager.addToHistory(message, result, result.metadata);
        
        // Update session stats and recent prompts
        setSessionStats(sessionManager.getStats());
        const history = sessionManager.getHistory();
        const prompts = history.map(item => item.query).reverse().slice(0, 5);
        setRecentPrompts(prompts);
        
        setSearchResult(result);
        setSearchProgress(null);
        
        console.log('[COT] CoT: Query added to session history');
      } catch (error) {
        console.error('Search error:', error);
        setSearchProgress(null);
        // You can add error handling UI here
      } finally {
        setIsSearching(false);
      }
      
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

  const handlePromptClick = (prompt) => {
    console.log('Recent prompt clicked:', prompt);
    
    // Load the saved result from session storage
    const historyEntry = sessionManager.getHistoryByQuery(prompt);
    
    if (historyEntry) {
      console.log('Loading saved result from session:', historyEntry);
      
      // Reconstruct the result object from history
      const savedResult = {
        summary: historyEntry.summary,
        sources: historyEntry.sources,
        metadata: historyEntry.metadata
      };
      
      setCurrentQuery(prompt);
      setSearchResult(savedResult);
      setIsSearching(false);
      setSearchProgress(null);
      setIsFromCache(true);
    } else {
      console.log('No saved result found, running new search');
      setMessage(prompt);
      setTimeout(() => {
        handleSendMessage();
      }, 100);
    }
  };

  const handleNewChat = () => {
    console.log('Starting new chat...');
    setMessage('');
    setSearchResult(null);
    setIsSearching(false);
    setSearchProgress(null);
    setCurrentQuery('');
    setActiveItem('new-chat');
  };

  return (
    <div className="min-h-screen relative bg-white">
      {/* Full Page Container */}
      <div className="flex relative overflow-hidden" style={{ height: '100vh' }}>
        {/* AnimatedLeftNav Sidebar */}
        <AnimatedLeftNav 
          activeItem={activeItem}
          onItemClick={handleItemClick}
          recentPrompts={recentPrompts}
          onPromptClick={handlePromptClick}
          onNewChat={handleNewChat}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col bg-transparent" style={{ height: '100vh' }}>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto">
            {/* Hero Section or Search Results */}
            <div className="flex flex-col items-center justify-center px-12 pt-20 pb-8">
              {/* Show search results or hero section */}
              {isSearching ? (
                <ProgressTracker progress={searchProgress} currentQuery={currentQuery} />
              ) : searchResult ? (
                <SearchResults result={searchResult} isLoading={false} skipTypewriter={isFromCache} />
              ) : (
                <DashboardWelcome 
                  userName="Marcus" 
                  onPromptClick={(prompt) => {
                    setMessage(prompt);
                    setTimeout(() => {
                      handleSendMessage();
                    }, 100);
                  }} 
                />
              )}
            </div>
          </div>

          {/* Fixed Input Area at Bottom */}
          <div className="relative z-20 px-12 py-6 bg-transparent">
            <div className="max-w-4xl mx-auto">
              <PromptInputBox 
                onSend={(msg, files) => {
                  setMessage(msg);
                  setTimeout(() => handleSendMessage(), 100);
                }}
                isLoading={isSearching}
                placeholder="Ask Follow Up"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;