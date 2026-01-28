// Mock data for TypingMind interface

export const aiAgents = [
  {
    id: 1,
    title: "India Respiratory Market",
    description: "IQVIA chronic respiratory market share (2020–2025) with HHI metrics.",
    icon: "mail",
    iconColor: "#FEF3C7",
    iconForeground: "#F59E0B"
  },
  {
    id: 2,
    title: "IPF Competitive Landscape",
    description: "India IPF market: branded vs. generic drug penetration analysis.",
    icon: "youtube",
    iconColor: "#FEE2E2",
    iconForeground: "#EF4444"
  },
  {
    id: 3,
    title: "Top 10 Firms - PAH & Bronchiectasis",
    description: "Market leaders in PAH and bronchiectasis therapies, India 2025.",
    icon: "code",
    iconColor: "#E9D5FF",
    iconForeground: "#A855F7"
  },
  {
    id: 4,
    title: "Asia-Pacific HHI Analysis",
    description: "MIDAS respiratory therapy segments with HHI < 0.2 in APAC.",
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