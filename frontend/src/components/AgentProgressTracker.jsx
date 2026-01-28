import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Loader2 } from 'lucide-react';
import Plan from './ui/agent-plan';

const AgentProgressTracker = ({ progress, currentQuery }) => {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    if (!progress) return;

    // Map progress stages to agent tasks
    const progressToTasks = () => {
      const newTasks = [
        {
          id: '1',
          title: 'Query Analysis',
          description: 'Analyzing and decomposing your research question',
          status: progress.completedStages?.includes('decompose') 
            ? 'completed' 
            : progress.currentStage === 'decompose' 
              ? 'in-progress' 
              : 'pending',
          priority: 'high',
          level: 0,
          dependencies: [],
          subtasks: [
            {
              id: '1.1',
              title: 'Parse query structure',
              description: 'Understanding the main question and intent',
              status: progress.completedStages?.includes('decompose') || progress.currentStage === 'decompose' 
                ? 'completed' 
                : 'pending',
              priority: 'high',
              tools: ['query-analyzer', 'nlp-processor'],
            },
            {
              id: '1.2',
              title: 'Generate sub-questions',
              description: `Breaking down into ${progress.details?.subQueries?.length || 3} focused sub-queries`,
              status: progress.completedStages?.includes('decompose') 
                ? 'completed' 
                : progress.currentStage === 'decompose' 
                  ? 'in-progress' 
                  : 'pending',
              priority: 'medium',
              tools: ['decomposition-engine', 'context-analyzer'],
            },
            {
              id: '1.3',
              title: 'Prioritize research angles',
              description: 'Determining optimal search strategy',
              status: progress.completedStages?.includes('decompose') 
                ? 'completed' 
                : 'pending',
              priority: 'medium',
              tools: ['priority-ranker'],
            },
          ],
        },
        {
          id: '2',
          title: 'Source Discovery',
          description: 'Searching authoritative databases and academic sources',
          status: progress.completedStages?.includes('search') 
            ? 'completed' 
            : progress.currentStage === 'search' 
              ? 'in-progress' 
              : 'pending',
          priority: 'high',
          level: 0,
          dependencies: ['1'],
          subtasks: [
            {
              id: '2.1',
              title: 'Query academic databases',
              description: `Searching PubMed, arXiv, and ${progress.details?.totalSources || 20}+ sources`,
              status: progress.currentStage === 'search' 
                ? 'in-progress' 
                : progress.completedStages?.includes('search') 
                  ? 'completed' 
                  : 'pending',
              priority: 'high',
              tools: ['pubmed-api', 'arxiv-search', 'scholar-api'],
            },
            {
              id: '2.2',
              title: 'Validate source credibility',
              description: 'Ranking sources by authority and relevance',
              status: progress.completedStages?.includes('search') 
                ? 'completed' 
                : progress.currentStage === 'search' && progress.details?.sourcesAnalyzed 
                  ? 'in-progress' 
                  : 'pending',
              priority: 'medium',
              tools: ['credibility-scorer', 'citation-analyzer'],
            },
            {
              id: '2.3',
              title: 'Extract key information',
              description: 'Gathering relevant data points from sources',
              status: progress.completedStages?.includes('search') 
                ? 'completed' 
                : 'pending',
              priority: 'high',
              tools: ['content-extractor', 'fact-checker'],
            },
          ],
        },
        {
          id: '3',
          title: 'Data Processing',
          description: 'Organizing and ranking retrieved information',
          status: progress.completedStages?.includes('accumulate') 
            ? 'completed' 
            : progress.currentStage === 'accumulate' 
              ? 'in-progress' 
              : 'pending',
          priority: 'medium',
          level: 1,
          dependencies: ['2'],
          subtasks: [
            {
              id: '3.1',
              title: 'Aggregate findings',
              description: 'Consolidating data from multiple sources',
              status: progress.currentStage === 'accumulate' 
                ? 'in-progress' 
                : progress.completedStages?.includes('accumulate') 
                  ? 'completed' 
                  : 'pending',
              priority: 'high',
              tools: ['data-aggregator', 'deduplicator'],
            },
            {
              id: '3.2',
              title: 'Identify patterns',
              description: 'Finding common themes and insights',
              status: progress.completedStages?.includes('accumulate') 
                ? 'completed' 
                : 'pending',
              priority: 'medium',
              tools: ['pattern-recognizer', 'ml-analyzer'],
            },
            {
              id: '3.3',
              title: 'Prepare synthesis data',
              description: 'Organizing insights for report generation',
              status: progress.completedStages?.includes('accumulate') 
                ? 'completed' 
                : 'pending',
              priority: 'medium',
              tools: ['data-structurer'],
            },
          ],
        },
        {
          id: '4',
          title: 'Report Generation',
          description: 'Synthesizing comprehensive research report',
          status: progress.completedStages?.includes('synthesize') 
            ? 'completed' 
            : progress.currentStage === 'synthesize' 
              ? 'in-progress' 
              : 'pending',
          priority: 'high',
          level: 1,
          dependencies: ['3'],
          subtasks: [
            {
              id: '4.1',
              title: 'Generate structured outline',
              description: 'Creating logical report structure',
              status: progress.currentStage === 'synthesize' 
                ? 'in-progress' 
                : progress.completedStages?.includes('synthesize') 
                  ? 'completed' 
                  : 'pending',
              priority: 'high',
              tools: ['outline-generator', 'structure-optimizer'],
            },
            {
              id: '4.2',
              title: 'Write comprehensive analysis',
              description: 'Composing detailed insights and findings',
              status: progress.currentStage === 'synthesize' 
                ? 'in-progress' 
                : progress.completedStages?.includes('synthesize') 
                  ? 'completed' 
                  : 'pending',
              priority: 'high',
              tools: ['llm-synthesizer', 'markdown-formatter'],
            },
            {
              id: '4.3',
              title: 'Format and finalize',
              description: 'Adding citations and polishing output',
              status: progress.completedStages?.includes('synthesize') 
                ? 'completed' 
                : 'pending',
              priority: 'medium',
              tools: ['citation-formatter', 'quality-checker'],
            },
          ],
        },
      ];

      return newTasks;
    };

    setTasks(progressToTasks());
  }, [progress]);

  if (!progress) return null;

  const formatTimeRemaining = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      <Card className="p-8 bg-white/80 backdrop-blur-xl border border-black/8 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-semibold text-[#1F2937] mb-2">AI Agent Research Pipeline</h3>
              <p className="text-sm text-[#6B7280] italic">"{currentQuery}"</p>
            </div>
            <div className="flex items-center gap-4">
              <Loader2 className="w-6 h-6 animate-spin text-[#7C3AED]" />
              <div className="text-right">
                <div className="text-sm font-semibold text-[#1F2937]">
                  {progress.timeRemaining ? formatTimeRemaining(progress.timeRemaining) : '~2m'}
                </div>
                <div className="text-xs text-[#6B7280]">remaining</div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200/60 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#7C3AED] to-purple-500 transition-all duration-500 ease-out"
              style={{ width: `${progress.percentage || 0}%` }}
            />
          </div>
        </div>

        {/* Agent Task Plan */}
        <div className="bg-gray-50/50 rounded-xl p-2">
          <Plan tasks={tasks} />
        </div>

        {/* Bottom Info */}
        <div className="flex items-center justify-between pt-4 mt-4 border-t border-black/8 text-xs text-[#6B7280]">
          <div className="flex items-center gap-6">
            {progress.details?.subQueries && (
              <div>
                <span className="font-semibold text-[#1F2937]">
                  {progress.details.subQueries.length}
                </span>{' '}
                sub-queries
              </div>
            )}
            {progress.details?.totalSources && (
              <div>
                <span className="font-semibold text-[#1F2937]">
                  {progress.details.totalSources}
                </span>{' '}
                sources analyzed
              </div>
            )}
          </div>
          <div className="text-[#6B7280]">Powered by multi-agent research</div>
        </div>
      </Card>
    </div>
  );
};

export default AgentProgressTracker;
