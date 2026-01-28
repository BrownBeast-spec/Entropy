import React from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Loader2, CheckCircle2, Clock, Search, FileText, Sparkles, Database } from 'lucide-react';

const ProgressTracker = ({ progress, currentQuery }) => {
  if (!progress) return null;

  const stages = [
    {
      id: 'decompose',
      title: 'Analyzing Query',
      icon: FileText,
      description: 'Breaking down complex query into sub-questions'
    },
    {
      id: 'search',
      title: 'Gathering Sources',
      icon: Search,
      description: 'Searching authoritative databases and sources'
    },
    {
      id: 'accumulate',
      title: 'Processing Data',
      icon: Database,
      description: 'Organizing and ranking retrieved information'
    },
    {
      id: 'synthesize',
      title: 'Generating Report',
      icon: Sparkles,
      description: 'Synthesizing insights into comprehensive answer'
    }
  ];

  const getStageStatus = (stageId) => {
    if (progress.completedStages?.includes(stageId)) {
      return 'completed';
    } else if (progress.currentStage === stageId) {
      return 'active';
    }
    return 'pending';
  };

  const formatTimeRemaining = (seconds) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
      <Card className="p-10 bg-white/80 backdrop-blur-xl border border-black/8 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.06)]">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-3xl font-semibold text-[#1F2937] mb-3">Researching Your Query</h3>
              <p className="text-[15px] text-[#6B7280] italic">"{currentQuery}"</p>
            </div>
            <div className="flex items-center gap-4">
              <Loader2 className="w-7 h-7 animate-spin text-[#7C3AED]" />
              <div className="text-right">
                <div className="text-base font-semibold text-[#1F2937]">
                  {progress.timeRemaining ? formatTimeRemaining(progress.timeRemaining) : '~2m'}
                </div>
                <div className="text-xs text-[#6B7280]">remaining</div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-200/60 rounded-full h-2.5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#7C3AED] to-purple-500 transition-all duration-500 ease-out"
              style={{ width: `${progress.percentage || 0}%` }}
            />
          </div>
        </div>

        {/* Stage Cards */}
        <div className="space-y-4 mb-8">
          {stages.map((stage, index) => {
            const status = getStageStatus(stage.id);
            const Icon = stage.icon;

            return (
              <div
                key={stage.id}
                className={`p-5 rounded-2xl border transition-all duration-300 ${
                  status === 'completed'
                    ? 'bg-green-50/80 border-green-200/60'
                    : status === 'active'
                    ? 'bg-purple-50/80 border-[#7C3AED]/30 shadow-lg shadow-purple-500/10'
                    : 'bg-white/60 border-black/8'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      status === 'completed'
                        ? 'bg-green-100'
                        : status === 'active'
                        ? 'bg-purple-100'
                        : 'bg-gray-100'
                    }`}
                  >
                    {status === 'completed' ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600" />
                    ) : status === 'active' ? (
                      <Loader2 className="w-6 h-6 animate-spin text-[#7C3AED]" />
                    ) : (
                      <Clock className="w-6 h-6 text-gray-400" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4
                        className={`text-[15px] font-semibold ${
                          status === 'completed'
                            ? 'text-green-800'
                            : status === 'active'
                            ? 'text-[#7C3AED]'
                            : 'text-gray-500'
                        }`}
                      >
                        {stage.title}
                      </h4>
                      {status === 'completed' && (
                        <Badge className="bg-green-100 text-green-700 text-xs rounded-lg px-2 py-0.5">Complete</Badge>
                      )}
                      {status === 'active' && (
                        <Badge className="bg-purple-100 text-[#7C3AED] text-xs rounded-lg px-2 py-0.5">In Progress</Badge>
                      )}
                    </div>
                    <p
                      className={`text-sm leading-relaxed ${
                        status === 'pending' ? 'text-gray-400' : 'text-[#6B7280]'
                      }`}
                    >
                      {stage.description}
                    </p>

                    {/* Active Stage Details */}
                    {status === 'active' && progress.details && (
                      <div className="mt-3 space-y-2">
                        {progress.details.subQueries && (
                          <div className="text-xs text-gray-600">
                            <span className="font-medium">Sub-queries identified:</span>{' '}
                            {progress.details.subQueries.length}
                          </div>
                        )}
                        {progress.details.currentSource && (
                          <div className="text-xs">
                            <span className="font-medium text-gray-600">Analyzing:</span>{' '}
                            <span className="text-sky-700 font-mono">
                              {progress.details.currentSource}
                            </span>
                          </div>
                        )}
                        {progress.details.sourcesAnalyzed !== undefined && (
                          <div className="flex items-center gap-2 text-xs text-gray-600">
                            <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                              <div
                                className="h-full bg-sky-500 rounded-full transition-all duration-300"
                                style={{
                                  width: `${
                                    (progress.details.sourcesAnalyzed /
                                      progress.details.totalSources) *
                                    100
                                  }%`
                                }}
                              />
                            </div>
                            <span className="font-medium">
                              {progress.details.sourcesAnalyzed}/{progress.details.totalSources}{' '}
                              sources
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Completed Stage Summary */}
                    {status === 'completed' && progress.stageSummaries?.[stage.id] && (
                      <div className="mt-2 text-xs text-green-700">
                        ✓ {progress.stageSummaries[stage.id]}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Info */}
        <div className="flex items-center justify-between pt-6 border-t border-black/8">
          <div className="flex items-center gap-8 text-sm text-[#6B7280]">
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
                sources
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="text-xs text-[#6B7280]">Powered by multi-stage research</div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ProgressTracker;
