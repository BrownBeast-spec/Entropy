// Mock data for TypingMind interface

export const aiAgents = [
  {
    id: 1,
    title: "Cold Email Template Expert",
    description: "Helped many people before to create cold email templates for various purposes.",
    icon: "mail",
    iconColor: "#FEF3C7",
    iconForeground: "#F59E0B"
  },
  {
    id: 2,
    title: "YouTube Content Writer",
    description: "Helped many people before to create cold email templates for various purposes.",
    icon: "youtube",
    iconColor: "#FEE2E2",
    iconForeground: "#EF4444"
  },
  {
    id: 3,
    title: "Pro Coder",
    description: "Helped many people before to create cold email templates for various purposes.",
    icon: "code",
    iconColor: "#E9D5FF",
    iconForeground: "#A855F7"
  },
  {
    id: 4,
    title: "Blog Image Generator",
    description: "Helped many people before to create cold email templates for various purposes.",
    icon: "image",
    iconColor: "#FED7AA",
    iconForeground: "#F97316"
  }
];

export const sidebarItems = [
  { id: 'new', icon: 'plus', label: 'New Chat' },
  { id: 'projects', icon: 'layout-grid', label: 'Projects' },
  { id: 'profile', icon: 'bot', label: 'GPT-4o', badge: true },
  { id: 'chat', icon: 'message-square', label: 'Chat' },
  { id: 'discover', icon: 'compass', label: 'Discover' },
  { id: 'calendar', icon: 'calendar', label: 'Calendar' },
  { id: 'link', icon: 'link', label: 'Links' },
  { id: 'teams', icon: 'users', label: 'Teams', showLabel: true },
  { id: 'settings', icon: 'settings', label: 'Settings' }
];

export const handleAgentClick = (agent) => {
  console.log('Agent clicked:', agent.title);
  // Simulate starting a conversation with the agent
  alert(`Starting conversation with ${agent.title}`);
};

export const handleSearch = (query) => {
  console.log('Search query:', query);
  // Simulate search functionality
};

export const handleSendMessage = (message) => {
  console.log('Sending message:', message);
  // Simulate sending a message
};