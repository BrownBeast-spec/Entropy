import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Compass, 
  BarChart3, 
  FileText, 
  Plus, 
  MessagesSquare, 
  ChevronRight,
  Search,
  Settings,
  User
} from "lucide-react";

const AnimatedMenuToggle = ({ isOpen }) => (
  <motion.div animate={{ y: isOpen ? 0 : 0 }} transition={{ duration: 0.3 }}>
    <motion.svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      initial="closed"
      animate={isOpen ? "open" : "closed"}
      transition={{ duration: 0.3 }}
      className="text-gray-900"
    >
      <motion.path
        fill="transparent"
        strokeWidth="2.5"
        stroke="currentColor"
        strokeLinecap="round"
        variants={{
          closed: { d: "M 2 2.5 L 22 2.5" },
          open: { d: "M 3 16.5 L 17 2.5" },
        }}
      />
      <motion.path
        fill="transparent"
        strokeWidth="2.5"
        stroke="currentColor"
        strokeLinecap="round"
        variants={{
          closed: { d: "M 2 12 L 22 12", opacity: 1 },
          open: { opacity: 0 },
        }}
        transition={{ duration: 0.2 }}
      />
      <motion.path
        fill="transparent"
        strokeWidth="2.5"
        stroke="currentColor"
        strokeLinecap="round"
        variants={{
          closed: { d: "M 2 21.5 L 22 21.5" },
          open: { d: "M 3 2.5 L 17 16.5" },
        }}
      />
    </motion.svg>
  </motion.div>
);

const CollapsibleSection = ({ title, children, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mb-3">
      <button
        className="w-full flex items-center justify-between py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {title}
        </span>
        <motion.div
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="py-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AnimatedLeftNav = ({ 
  activeItem, 
  onItemClick, 
  recentPrompts = [], 
  onPromptClick, 
  onNewChat 
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'new-chat', label: 'New Chat', icon: Plus, action: 'newChat' },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'library', label: 'Library', icon: BarChart3 },
    { id: 'files', label: 'Files', icon: FileText }
  ];

  const mobileSidebarVariants = {
    hidden: { x: "-100%" },
    visible: { x: 0 },
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleItemClick = (item) => {
    if (item.action === 'newChat' && onNewChat) {
      onNewChat();
    } else {
      onItemClick(item.id);
    }
    // Close mobile sidebar after clicking
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const handlePromptClickInternal = (prompt) => {
    if (onPromptClick) {
      onPromptClick(prompt);
    }
    // Close mobile sidebar after clicking
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={mobileSidebarVariants}
            transition={{ duration: 0.3 }}
            className="md:hidden fixed inset-0 z-50 bg-white"
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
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
                  onClick={toggleSidebar}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <motion.div
                    initial={{ rotate: 0 }}
                    animate={{ rotate: 0 }}
                    className="w-5 h-5 flex items-center justify-center"
                  >
                    <svg className="w-5 h-5 text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                  </motion.div>
                </button>
              </div>

              {/* Search Input */}
              <div className="px-4 py-3">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                  <input 
                    type="text" 
                    placeholder="Search chat" 
                    className="w-full pl-8 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-3 overflow-y-auto">
                <div className="space-y-0.5 mb-4">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeItem === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all duration-200 text-sm ${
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
                  <CollapsibleSection title="Recent Chats" defaultOpen={true}>
                    <div className="space-y-0.5">
                      {recentPrompts.slice(0, 5).map((prompt, index) => (
                        <button
                          key={index}
                          onClick={() => handlePromptClickInternal(prompt)}
                          title={prompt}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-700 hover:bg-gray-50 hover:text-gray-900 text-left transition-all duration-200"
                        >
                          <MessagesSquare className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                          <span className="truncate font-normal">{prompt}</span>
                        </button>
                      ))}
                    </div>
                  </CollapsibleSection>
                )}
              </nav>

              {/* Footer */}
              <div className="p-3 border-t border-gray-200">
                <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg p-3 mb-2">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="bg-gradient-to-br from-purple-600 to-pink-600 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                      PRO
                    </div>
                  </div>
                  <p className="text-[11px] text-gray-700 mb-2 leading-relaxed">
                    Upgrade for unlimited uploads and smarter AI.
                  </p>
                  <button className="w-full bg-transparent border border-gray-800 text-gray-800 text-xs font-medium py-1.5 rounded-md hover:bg-gray-800 hover:text-white transition-all duration-200 flex items-center justify-between px-3">
                    <span>Learn More</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
                
                {/* User Profile */}
                <button className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-gray-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-xs font-semibold text-gray-900">Entropy User</p>
                    <p className="text-[10px] text-gray-500">View profile</p>
                  </div>
                  <Settings className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-[240px] bg-white/95 backdrop-blur-sm flex-col border-r border-gray-200/50 shadow-sm" style={{ height: '100vh' }}>
        {/* Header with Logo */}
        <div className="px-5 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <svg className="w-4.5 h-4.5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" />
                <path d="M2 17L12 22L22 17V12L12 17L2 12V17Z" opacity="0.7" />
              </svg>
            </div>
            <h1 className="text-base font-semibold text-gray-900">Entropy</h1>
          </div>
          <button 
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-all duration-200"
            type="button"
          >
            <div className="w-5 h-5 border-2 border-gray-400 rounded" />
          </button>
        </div>

        {/* Search Input */}
        <div className="px-4 mb-5">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search chat" 
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-300 focus:border-transparent"
            />
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm group ${
                    isActive
                      ? 'bg-gray-100 text-gray-900 font-medium'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Recent Chats */}
          {recentPrompts.length > 0 && (
            <div className="mt-6">
              <CollapsibleSection title="Recent Chats" defaultOpen={true}>
                <div className="space-y-1">
                  {recentPrompts.slice(0, 3).map((prompt, index) => (
                    <button
                      key={index}
                      onClick={() => handlePromptClickInternal(prompt)}
                      title={prompt}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:text-gray-900 text-left transition-all duration-200 group"
                    >
                      <MessagesSquare className="w-4 h-4 flex-shrink-0 text-gray-400" />
                      <span className="truncate font-normal">{prompt}</span>
                    </button>
                  ))}
                </div>
              </CollapsibleSection>
            </div>
          )}
        </nav>

        {/* Upgrade Section */}
        <div className="px-4 mb-4">
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-gradient-to-br from-purple-600 to-pink-600 text-white text-xs font-bold px-2.5 py-1 rounded">
                PRO
              </div>
            </div>
            <p className="text-xs text-gray-700 mb-3 leading-relaxed">
              Upgrade for limit uploads, smarter AI, and more Pro Search.
            </p>
            <button className="w-full bg-transparent border border-gray-800 text-gray-800 text-sm font-medium py-2 rounded-lg hover:bg-gray-800 hover:text-white transition-all duration-200 flex items-center justify-between px-3">
              <span>Learn More</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Toggle Button - Fixed at top */}
      <div className="md:hidden fixed top-4 left-4 z-40">
        <button
          onClick={toggleSidebar}
          aria-label="Toggle menu"
          className="p-3 bg-white rounded-xl shadow-lg hover:bg-gray-50 transition-colors border border-gray-200 focus:outline-none"
        >
          <AnimatedMenuToggle isOpen={isOpen} />
        </button>
      </div>
    </>
  );
};

export default AnimatedLeftNav;
