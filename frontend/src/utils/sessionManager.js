/**
 * Chain of Thought (CoT) Session Manager
 * Maintains conversation history and context across queries
 */

const SESSION_STORAGE_KEY = 'entropy_cot_session';
const MAX_SESSION_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_HISTORY_ENTRIES = 10; // Keep last 10 queries

class SessionManager {
  constructor() {
    this.currentSession = this.loadSession();
  }

  /**
   * Initialize or get current session
   */
  loadSession() {
    try {
      const stored = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!stored) {
        return this.createNewSession();
      }

      const session = JSON.parse(stored);
      
      // Check if session is expired
      const age = Date.now() - session.startTime;
      if (age > MAX_SESSION_AGE_MS) {
        console.log('Session expired, creating new session');
        return this.createNewSession();
      }

      return session;
    } catch (error) {
      console.error('Error loading session:', error);
      return this.createNewSession();
    }
  }

  /**
   * Create a new session
   */
  createNewSession() {
    const session = {
      sessionId: this.generateSessionId(),
      startTime: Date.now(),
      lastActivity: Date.now(),
      history: [],
      metadata: {
        totalQueries: 0,
        totalSources: 0,
        domains: new Set()
      }
    };
    
    this.saveSession(session);
    return session;
  }

  /**
   * Generate unique session ID
   */
  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Add query and results to session history
   */
  addToHistory(query, result, metadata) {
    const historyEntry = {
      timestamp: Date.now(),
      query: query,
      summary: result.summary,
      sources: result.sources,
      metadata: metadata,
      queryId: `query_${Date.now()}`
    };

    this.currentSession.history.push(historyEntry);
    
    // Keep only last N entries
    if (this.currentSession.history.length > MAX_HISTORY_ENTRIES) {
      this.currentSession.history = this.currentSession.history.slice(-MAX_HISTORY_ENTRIES);
    }

    // Update session metadata
    this.currentSession.metadata.totalQueries++;
    this.currentSession.metadata.totalSources += (result.sources?.length || 0);
    this.currentSession.lastActivity = Date.now();

    // Track domains
    if (result.sources) {
      result.sources.forEach(source => {
        if (source.url) {
          try {
            const domain = new URL(source.url).hostname;
            this.currentSession.metadata.domains.add(domain);
          } catch (e) {}
        }
      });
    }

    this.saveSession(this.currentSession);
    return historyEntry;
  }

  /**
   * Get session history
   */
  getHistory() {
    return this.currentSession.history || [];
  }

  /**
   * Get history entry by query text
   */
  getHistoryByQuery(query) {
    const history = this.getHistory();
    return history.find(entry => entry.query === query);
  }

  /**
   * Get recent queries (last N)
   */
  getRecentQueries(count = 3) {
    const history = this.getHistory();
    return history.slice(-count);
  }

  /**
   * Build Chain of Thought context for new query
   */
  buildCoTContext(newQuery) {
    const history = this.getRecentQueries(3);
    
    if (history.length === 0) {
      return null; // No context, first query in session
    }

    const context = {
      sessionId: this.currentSession.sessionId,
      previousQueries: history.map(h => ({
        query: h.query,
        timestamp: h.timestamp,
        keyFindings: this.extractKeyFindings(h.summary),
        topSources: h.sources?.slice(0, 3).map(s => s.url) || []
      })),
      relationshipToNew: this.analyzeQueryRelationship(history, newQuery),
      suggestedContext: this.generateContextSummary(history)
    };

    return context;
  }

  /**
   * Extract key findings from summary (first few bullet points)
   */
  extractKeyFindings(summary) {
    if (!summary) return [];
    
    const lines = summary.split('\n');
    const findings = [];
    
    for (const line of lines) {
      if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
        findings.push(line.trim().replace(/^[-•]\s*/, ''));
        if (findings.length >= 3) break;
      }
    }
    
    return findings;
  }

  /**
   * Analyze relationship between previous queries and new query
   */
  analyzeQueryRelationship(history, newQuery) {
    const lastQuery = history[history.length - 1]?.query.toLowerCase() || '';
    const newQueryLower = newQuery.toLowerCase();
    
    // Simple keyword overlap analysis
    const lastWords = new Set(lastQuery.split(/\s+/));
    const newWords = new Set(newQueryLower.split(/\s+/));
    const overlap = [...lastWords].filter(w => newWords.has(w) && w.length > 3);
    
    if (overlap.length > 2) {
      return 'follow_up'; // Likely a follow-up question
    } else if (overlap.length > 0) {
      return 'related'; // Related topic
    } else {
      return 'new_topic'; // Different topic
    }
  }

  /**
   * Generate context summary from history
   */
  generateContextSummary(history) {
    if (history.length === 0) return '';
    
    const queries = history.map(h => h.query).join('; ');
    return `Previous research context: ${queries}`;
  }

  /**
   * Get full session context for API
   */
  getSessionContext() {
    return {
      sessionId: this.currentSession.sessionId,
      historyCount: this.currentSession.history.length,
      recentQueries: this.getRecentQueries(3).map(h => h.query),
      sessionDuration: Date.now() - this.currentSession.startTime,
      totalQueries: this.currentSession.metadata.totalQueries
    };
  }

  /**
   * Clear current session
   */
  clearSession() {
    this.currentSession = this.createNewSession();
    console.log('Session cleared, new session created');
  }

  /**
   * Save session to localStorage
   */
  saveSession(session) {
    try {
      // Convert Set to Array for JSON serialization
      const sessionToSave = {
        ...session,
        metadata: {
          ...session.metadata,
          domains: Array.from(session.metadata.domains)
        }
      };
      
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionToSave));
    } catch (error) {
      console.error('Error saving session:', error);
    }
  }

  /**
   * Export session for debugging
   */
  exportSession() {
    return JSON.stringify(this.currentSession, null, 2);
  }

  /**
   * Get session statistics
   */
  getStats() {
    return {
      sessionId: this.currentSession.sessionId,
      duration: Date.now() - this.currentSession.startTime,
      totalQueries: this.currentSession.metadata.totalQueries,
      totalSources: this.currentSession.metadata.totalSources,
      uniqueDomains: this.currentSession.metadata.domains?.size || 0,
      historySize: this.currentSession.history.length
    };
  }
}

// Singleton instance
const sessionManager = new SessionManager();

export default sessionManager;
