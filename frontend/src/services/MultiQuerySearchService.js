import axios from 'axios';

class MultiQuerySearchService {
  constructor() {
    this.backendUrl = 'http://localhost:3001'; // Direct URL to backend
  }

  /**
   * Stage 1: Query Decomposition
   * Breaks down complex queries into simpler sub-questions (max 5)
   */
  async decompose(userQuery, isProMode = true) {
    try {
      const response = await axios.post(`${this.backendUrl}/api/decompose`, {
        query: userQuery,
        model: isProMode ? 'sonar-pro' : 'sonar'
      });
      
      return response.data.subQueries;
    } catch (error) {
      console.error('Error in decomposition:', error);
      // Fallback: return original query
      return [userQuery];
    }
  }

  /**
   * Stage 2: Multi-Query Search Execution
   * Executes searches for all sub-queries in parallel
   */
  async executeMultiSearch(subQueries) {
    try {
      const response = await axios.post(`${this.backendUrl}/api/search`, {
        queries: subQueries
      });

      return response.data.results;
    } catch (error) {
      console.error('Error executing multi-search:', error);
      throw error;
    }
  }

  /**
   * Stage 3: Data Accumulation
   * Accumulates search results in memory
   */
  accumulateData(userQuery, subQueries, searchResults) {
    const accumulatedData = {
      originalQuery: userQuery,
      timestamp: new Date().toISOString(),
      subQueries: [],
      totalResults: 0
    };

    subQueries.forEach((subQuery, index) => {
      const results = searchResults[index] || [];
      accumulatedData.subQueries.push({
        query: subQuery,
        results: results,
        resultCount: results.length
      });
      accumulatedData.totalResults += results.length;
    });

    return accumulatedData;
  }

  /**
   * Stage 4: Summary Generation
   * Synthesizes information from all search results with Chain of Thought context
   */
  async synthesize(accumulatedData, cotContext = null, isProMode = true) {
    try {
      const payload = {
        accumulatedData,
        model: isProMode ? 'sonar-pro' : 'sonar'
      };
      
      // Include Chain of Thought context if available
      if (cotContext) {
        payload.cotContext = cotContext;
        console.log('[COT] CoT: Sending context to synthesis endpoint');
      }
      
      const response = await axios.post(`${this.backendUrl}/api/synthesize`, payload);

      return response.data;
    } catch (error) {
      console.error('Error in synthesis:', error);
      throw error;
    }
  }

  /**
   * Main process method - orchestrates all stages
   * @param {string} userQuery - The user's search query
   * @param {function} onProgress - Progress callback function
   * @param {object} cotContext - Chain of Thought context from session
   * @param {boolean} isProMode - Whether to use Pro model (sonar-pro) or Quick model (sonar)
   */
  async process(userQuery, onProgress = null, cotContext = null, isProMode = true) {
    const startTime = Date.now();
    const estimatedTotalTime = 120000; // 2 minutes estimate

    try {
      // Stage 1: Decompose
      console.log('[SEARCH] Stage 1: Decomposing query...');
      if (onProgress) {
        onProgress({
          currentStage: 'decompose',
          completedStages: [],
          percentage: 10,
          timeRemaining: Math.floor((estimatedTotalTime - (Date.now() - startTime)) / 1000),
          details: {}
        });
      }

      const subQueries = await this.decompose(userQuery, isProMode);
      console.log('[OK] Sub-queries:', subQueries);

      if (onProgress) {
        onProgress({
          currentStage: 'search',
          completedStages: ['decompose'],
          percentage: 25,
          timeRemaining: Math.floor((estimatedTotalTime - (Date.now() - startTime)) / 1000),
          details: {
            subQueries: subQueries,
            totalSources: subQueries.length * 25 // Updated: 25 sources per query
          },
          stageSummaries: {
            decompose: `Identified ${subQueries.length} sub-questions`
          }
        });
      }

      // Stage 2: Multi-search
      console.log('[WEB] Stage 2: Executing multi-search...');
      const searchResults = await this.executeMultiSearchWithProgress(subQueries, (progress) => {
        if (onProgress) {
          onProgress({
            currentStage: 'search',
            completedStages: ['decompose'],
            percentage: 25 + (progress * 0.4), // 25% to 65%
            timeRemaining: Math.floor((estimatedTotalTime - (Date.now() - startTime)) / 1000),
            details: {
              subQueries: subQueries,
              currentSource: progress.currentSource,
              sourcesAnalyzed: progress.sourcesAnalyzed,
              totalSources: progress.totalSources
            },
            stageSummaries: {
              decompose: `Identified ${subQueries.length} sub-questions`
            }
          });
        }
      });
      console.log('[OK] Search completed');

      // Stage 3: Accumulate
      console.log('[DATA] Stage 3: Accumulating data...');
      if (onProgress) {
        onProgress({
          currentStage: 'accumulate',
          completedStages: ['decompose', 'search'],
          percentage: 70,
          timeRemaining: Math.floor((estimatedTotalTime - (Date.now() - startTime)) / 1000),
          details: {
            subQueries: subQueries
          },
          stageSummaries: {
            decompose: `Identified ${subQueries.length} sub-questions`,
            search: `Retrieved ${searchResults.flat().length} sources`
          }
        });
      }

      const accumulatedData = this.accumulateData(userQuery, subQueries, searchResults);
      console.log('[OK] Data accumulated:', accumulatedData.totalResults, 'results');

      if (onProgress) {
        onProgress({
          currentStage: 'synthesize',
          completedStages: ['decompose', 'search', 'accumulate'],
          percentage: 80,
          timeRemaining: Math.floor((estimatedTotalTime - (Date.now() - startTime)) / 1000),
          details: {
            subQueries: subQueries
          },
          stageSummaries: {
            decompose: `Identified ${subQueries.length} sub-questions`,
            search: `Retrieved ${searchResults.flat().length} sources`,
            accumulate: `Organized ${accumulatedData.totalResults} results`
          }
        });
      }

      // Stage 4: Synthesize (with CoT context if available)
      console.log('[GEN] Stage 4: Generating summary...');
      console.log(`[MODEL] Using ${isProMode ? 'sonar-pro' : 'sonar'} model`);
      if (cotContext) {
        console.log('[COT] CoT: Including context from previous queries');
      }
      const finalResult = await this.synthesize(accumulatedData, cotContext, isProMode);
      console.log('[OK] Summary generated');

      if (onProgress) {
        onProgress({
          currentStage: 'complete',
          completedStages: ['decompose', 'search', 'accumulate', 'synthesize'],
          percentage: 100,
          timeRemaining: 0,
          stageSummaries: {
            decompose: `Identified ${subQueries.length} sub-questions`,
            search: `Retrieved ${searchResults.flat().length} sources`,
            accumulate: `Organized ${accumulatedData.totalResults} results`,
            synthesize: 'Generated comprehensive report'
          }
        });
      }

      return {
        ...finalResult,
        query: userQuery,
        accumulatedData
      };
    } catch (error) {
      console.error('Error in search process:', error);
      throw error;
    }
  }

  /**
   * Execute multi-search with progress tracking
   */
  async executeMultiSearchWithProgress(subQueries, onProgress) {
    let sourcesAnalyzed = 0;
    const totalSources = subQueries.length * 25; // Estimate 25 sources per query (increased from 3)

    const results = [];
    for (let i = 0; i < subQueries.length; i++) {
      const query = subQueries[i];
      
      if (onProgress) {
        onProgress({
          currentSource: query,
          sourcesAnalyzed: sourcesAnalyzed,
          totalSources: totalSources
        });
      }

      const response = await axios.post(`${this.backendUrl}/api/search`, {
        queries: [query]
      });

      results.push(response.data.results[0] || []);
      sourcesAnalyzed += 25; // Increment by estimated sources (updated to 25)

      if (onProgress) {
        onProgress({
          currentSource: query,
          sourcesAnalyzed: Math.min(sourcesAnalyzed, totalSources),
          totalSources: totalSources
        });
      }

      // Small delay to show progress
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return results;
  }
}

export default MultiQuerySearchService;
