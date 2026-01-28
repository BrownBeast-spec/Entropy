import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { ExternalLink, ChevronDown, ChevronUp, Loader2, Clock, CheckCircle2, Download, Flame, Reply, Repeat, MessageSquarePlus, Sparkles, Eye, Shield, TrendingUp } from 'lucide-react';
import { generatePDF } from '../utils/pdfGenerator';
import { useTextStream } from './ui/response-stream';

const SearchResults = ({ result, isLoading, skipTypewriter = false }) => {
  const [showAllSources, setShowAllSources] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleExportPDF = async () => {
    if (!result) return;
    
    setIsGeneratingPDF(true);
    try {
      await generatePDF(result);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Use the ResponseStream hook for typewriter effect
  const { displayedText, isComplete } = useTextStream({
    textStream: result?.summary || '',
    speed: 90,
    mode: 'typewriter',
    onComplete: () => {},
  });

  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8">
        <Card className="p-8 bg-white/40 backdrop-blur-xl border border-white/60">
          <div className="flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing your query...</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Decomposing query into sub-questions</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Searching the web for relevant information</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Synthesizing comprehensive answer</span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const { summary, sources, metadata, accumulatedData } = result;

  // Function to render markdown-like text
  const renderMarkdown = (text) => {
    if (!text) return null;

    // Split by lines and process
    const lines = text.split('\n');
    const elements = [];
    let currentList = [];
    let currentTable = [];
    let currentCodeBlock = [];
    let inTable = false;
    let inCodeBlock = false;
    let codeLanguage = '';
    let elementCounter = 0; // Add counter for unique keys

    lines.forEach((line, index) => {
      // Code blocks
      if (line.trim().startsWith('```')) {
        if (!inCodeBlock) {
          // Starting code block
          inCodeBlock = true;
          codeLanguage = line.trim().replace('```', '');
          if (currentList.length > 0) {
            elements.push(<ul key={`list-${index}`} className="list-disc pl-6 mb-4">{currentList}</ul>);
            currentList = [];
          }
        } else {
          // Ending code block
          inCodeBlock = false;
          const codeContent = currentCodeBlock.join('\n');
          elements.push(
            <pre key={`code-${elementCounter++}`} className="bg-gray-900 text-gray-100 p-4 rounded-lg mb-4 overflow-x-auto">
              <code className={`language-${codeLanguage}`}>{codeContent}</code>
            </pre>
          );
          currentCodeBlock = [];
          codeLanguage = '';
        }
        return;
      }

      if (inCodeBlock) {
        currentCodeBlock.push(line);
        return;
      }

      // Headers
      if (line.startsWith('###')) {
        if (currentList.length > 0) {
          elements.push(<ul key={`list-${elementCounter++}`} className="list-disc pl-6 mb-4">{currentList}</ul>);
          currentList = [];
        }
        elements.push(<h3 key={`h3-${elementCounter++}`} className="text-xl font-bold text-gray-900 mt-6 mb-3">{line.replace('###', '').trim()}</h3>);
      } else if (line.startsWith('##')) {
        if (currentList.length > 0) {
          elements.push(<ul key={`list-${elementCounter++}`} className="list-disc pl-6 mb-4">{currentList}</ul>);
          currentList = [];
        }
        elements.push(<h2 key={`h2-${elementCounter++}`} className="text-2xl font-bold text-gray-900 mt-8 mb-4">{line.replace('##', '').trim()}</h2>);
      } else if (line.startsWith('#')) {
        if (currentList.length > 0) {
          elements.push(<ul key={`list-${elementCounter++}`} className="list-disc pl-6 mb-4">{currentList}</ul>);
          currentList = [];
        }
        elements.push(<h1 key={`h1-${elementCounter++}`} className="text-3xl font-bold text-gray-900 mt-8 mb-4">{line.replace('#', '').trim()}</h1>);
      }
      // Lists
      else if (line.trim().startsWith('-') || line.trim().startsWith('•')) {
        let listItemText = line.replace(/^[-•]\s*/, '').trim();
        // Process markdown formatting in list items
        // Bold text **text**
        listItemText = listItemText.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>');
        // Italic text *text* (but not ** which is bold)
        listItemText = listItemText.replace(/(?<!\*)\*(?!\*)(.+?)\*(?!\*)/g, '<em>$1</em>');
        // Inline code `code`
        listItemText = listItemText.replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>');
        currentList.push(<li key={`li-${elementCounter++}`} className="mb-2 text-gray-700" dangerouslySetInnerHTML={{ __html: listItemText }} />);
      }
      // Tables
      else if (line.includes('|')) {
        inTable = true;
        currentTable.push(line);
      }
      // Regular paragraphs
      else if (line.trim()) {
        if (currentList.length > 0) {
          elements.push(<ul key={`list-${elementCounter++}`} className="list-disc pl-6 mb-4">{currentList}</ul>);
          currentList = [];
        }
        if (inTable && currentTable.length > 0) {
          elements.push(renderTable(currentTable, `table-${elementCounter++}`));
          currentTable = [];
          inTable = false;
        }
        // Process markdown formatting in paragraphs
        let processedLine = line;
        // Bold text **text** (process first to avoid conflicts)
        processedLine = processedLine.replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>');
        // Italic text *text* (but not ** which is bold)
        processedLine = processedLine.replace(/(?<!\*)\*(?!\*)(.+?)\*(?!\*)/g, '<em>$1</em>');
        // Inline code `code`
        processedLine = processedLine.replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>');
        elements.push(<p key={`p-${elementCounter++}`} className="mb-4 text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: processedLine }} />);
      }
    });

    if (currentList.length > 0) {
      elements.push(<ul key={`final-list-${elementCounter++}`} className="list-disc pl-6 mb-4">{currentList}</ul>);
    }
    if (currentTable.length > 0) {
      elements.push(renderTable(currentTable, `final-table-${elementCounter++}`));
    }
    if (currentCodeBlock.length > 0) {
      const codeContent = currentCodeBlock.join('\n');
      elements.push(
        <pre key={`final-code-${elementCounter++}`} className="bg-gray-900 text-gray-100 p-4 rounded-lg mb-4 overflow-x-auto">
          <code className={`language-${codeLanguage}`}>{codeContent}</code>
        </pre>
      );
    }

    return elements;
  };

  const renderTable = (lines, key) => {
    if (lines.length < 2) return null;

    const headers = lines[0].split('|').map(h => h.trim()).filter(h => h);
    const rows = lines.slice(2).map(line => 
      line.split('|').map(cell => cell.trim()).filter(cell => cell)
    );

    return (
      <div key={key} className="overflow-x-auto mb-6">
        <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              {headers.map((header, i) => (
                <th key={i} className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                {row.map((cell, j) => (
                  <td key={j} className="px-4 py-3 text-sm text-gray-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Backend returns sources as a flat array, not nested
  const allSources = (Array.isArray(sources) ? sources : []).filter(source => source && source.title && source.url);
  const displayedSources = allSources; // Show all sources by default

  return (
    <div className="w-full max-w-4xl mx-auto space-y-5">
      {/* Query Display */}
      {result.query && (
        <div className="pt-2">
          <h1 className="text-4xl font-semibold text-[#1F2937] mb-6 leading-snug">{result.query}</h1>
        </div>
      )}

      {/* Pro Research Badge */}
      <div className="flex items-center gap-3 mb-8">
        <Badge className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-white text-gray-900 text-xs font-medium rounded-xl shadow-md shadow-black/5 border border-black/8">
          <Flame className="w-4 h-4 text-[#7C3AED]" />
          Pro Research
        </Badge>
        <button className="flex items-center gap-2 text-sm text-[#6B7280] hover:text-gray-900 transition-colors duration-300">
          <span>{metadata?.queriesExecuted || 4} steps completed</span>
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Sources Section */}
      <div className="space-y-4 mb-10">
        <div className="flex items-center gap-2">
          <ExternalLink className="w-4 h-4 text-gray-700" />
          <h2 className="text-base font-semibold text-[#1F2937]">Sources ({allSources.length})</h2>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {allSources.slice(0, 3).map((source, index) => (
            <Card 
              key={index} 
              className="p-5 bg-white/80 backdrop-blur-xl border border-black/8 hover:border-black/12 hover:shadow-[0_8px_32px_rgba(0,0,0,0.08)] hover:bg-white/95 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer group rounded-2xl"
            >
              <a 
                href={source.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="block"
              >
                <h3 className="font-medium text-sm text-[#1F2937] mb-3 line-clamp-2 leading-relaxed">
                  {source.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                  <img 
                    src={`https://www.google.com/s2/favicons?domain=${new URL(source.url).hostname}&sz=64`} 
                    alt="" 
                    className="w-4 h-4 rounded-sm"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <span className="truncate">{new URL(source.url).hostname}</span>
                </div>
              </a>
            </Card>
          ))}
        </div>
        {allSources.length > 3 && (
          <button className="flex items-center gap-2 text-sm text-[#7C3AED] hover:text-purple-700 font-medium transition-colors duration-300">
            <Eye className="w-4 h-4" />
            <span>See All Results</span>
          </button>
        )}
      </div>

      {/* Main Results */}
      <Tabs defaultValue="answer" className="w-full">
        <TabsList className="bg-transparent border-b border-black/8 rounded-none h-auto p-0 w-full justify-start gap-8 mb-6">
          <TabsTrigger 
            value="answer" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#7C3AED] data-[state=active]:bg-transparent bg-transparent px-0 pb-3 pt-0 text-[15px] font-normal text-[#6B7280] data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-none data-[state=active]:font-medium transition-all duration-300"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Answer
          </TabsTrigger>
          <TabsTrigger 
            value="regulatory" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#7C3AED] data-[state=active]:bg-transparent bg-transparent px-0 pb-3 pt-0 text-[15px] font-normal text-[#6B7280] data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-none data-[state=active]:font-medium transition-all duration-300"
          >
            <Shield className="w-4 h-4 mr-2" />
            Regulatory Risks
          </TabsTrigger>
          <TabsTrigger 
            value="trade" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#7C3AED] data-[state=active]:bg-transparent bg-transparent px-0 pb-3 pt-0 text-[15px] font-normal text-[#6B7280] data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-none data-[state=active]:font-medium transition-all duration-300"
          >
            <TrendingUp className="w-4 h-4 mr-2" />
            Trade & Market
          </TabsTrigger>
          <TabsTrigger 
            value="sources" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#7C3AED] data-[state=active]:bg-transparent bg-transparent px-0 pb-3 pt-0 text-[15px] font-normal text-[#6B7280] data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-none data-[state=active]:font-medium transition-all duration-300"
          >
            Sources
          </TabsTrigger>
          <TabsTrigger 
            value="details" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#7C3AED] data-[state=active]:bg-transparent bg-transparent px-0 pb-3 pt-0 text-[15px] font-normal text-[#6B7280] data-[state=active]:text-[#7C3AED] data-[state=active]:shadow-none data-[state=active]:font-medium transition-all duration-300"
          >
            Details
          </TabsTrigger>
        </TabsList>

        {/* Answer Tab */}
        <TabsContent value="answer" className="mt-0">
          <div className="prose prose-gray max-w-none text-[15px] leading-[1.7] text-[#1F2937]">
            {skipTypewriter ? (
              renderMarkdown(summary)
            ) : (
              <>
                {renderMarkdown(displayedText)}
              </>
            )}
          </div>

          {/* Action Buttons */}
          <div className="mt-10 pt-6 border-t border-black/8 flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-black/10 hover:bg-purple-50 hover:border-[#7C3AED]/30 text-sm h-10 px-5 rounded-xl transition-all duration-300 font-medium"
            >
              <Reply className="w-4 h-4" />
              Reply
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-black/10 hover:bg-purple-50 hover:border-[#7C3AED]/30 text-sm h-10 px-5 rounded-xl transition-all duration-300 font-medium"
            >
              <Repeat className="w-4 h-4" />
              Rephrase
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-black/10 hover:bg-purple-50 hover:border-[#7C3AED]/30 text-sm h-10 px-5 rounded-xl transition-all duration-300 font-medium"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Ask Follow Up
            </Button>
            <div className="ml-auto flex items-center gap-3">
              <Button
                onClick={handleExportPDF}
                disabled={isGeneratingPDF}
                variant="outline"
                size="sm"
                className="border-black/10 hover:bg-purple-50 hover:border-[#7C3AED]/30 text-sm h-10 px-5 rounded-xl transition-all duration-300 font-medium"
              >
                {isGeneratingPDF ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </>
                )}
              </Button>
              <Badge variant="outline" className="border-green-300 bg-green-50 text-green-700 text-xs px-3 py-1.5 rounded-lg font-medium">
                Pro
              </Badge>
            </div>
          </div>
        </TabsContent>

        {/* Regulatory Risks Tab */}
        <TabsContent value="regulatory" className="mt-0">
          <div className="space-y-6">
            {result.regulatoryRisks ? (
              <>
                {/* Risk Level Summary */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Shield className={`w-6 h-6 ${
                      result.regulatoryRisks.riskLevel === 'critical' ? 'text-red-600' :
                      result.regulatoryRisks.riskLevel === 'high' ? 'text-orange-600' :
                      result.regulatoryRisks.riskLevel === 'medium' ? 'text-yellow-600' :
                      'text-green-600'
                    }`} />
                    <h3 className="text-lg font-semibold text-gray-900">
                      Regulatory Risk Assessment
                    </h3>
                    <Badge className={`ml-auto ${
                      result.regulatoryRisks.riskLevel === 'critical' ? 'bg-red-100 text-red-800' :
                      result.regulatoryRisks.riskLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                      result.regulatoryRisks.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {result.regulatoryRisks.riskLevel.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-gray-700 mb-4">{result.regulatoryRisks.riskSummary}</p>
                  <div className="text-sm text-gray-600">
                    Total Events: {result.regulatoryRisks.totalEvents}
                  </div>
                </div>

                {/* Recalls */}
                {result.regulatoryRisks.recalls && result.regulatoryRisks.recalls.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Product Recalls</h4>
                    <div className="space-y-3">
                      {result.regulatoryRisks.recalls.slice(0, 5).map((recall, index) => (
                        <div key={index} className="border border-red-200 rounded p-3 bg-red-50">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium text-red-900">{recall.product || 'Unknown Product'}</span>
                            <Badge variant="outline" className="border-red-300 text-red-700">
                              {recall.classification || 'N/A'}
                            </Badge>
                          </div>
                          <p className="text-sm text-red-800 mb-1">{recall.reason || 'No reason specified'}</p>
                          <p className="text-xs text-red-600">Date: {recall.date || 'Unknown'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Adverse Events */}
                {result.regulatoryRisks.adverseEvents && result.regulatoryRisks.adverseEvents.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">
                      Adverse Events ({result.regulatoryRisks.adverseEvents.length} reported)
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full border border-gray-200 rounded">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Date</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Reaction</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Outcome</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Seriousness</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.regulatoryRisks.adverseEvents.slice(0, 10).map((event, index) => (
                            <tr key={index} className="border-t border-gray-200">
                              <td className="px-4 py-2 text-sm text-gray-700">{event.date || 'N/A'}</td>
                              <td className="px-4 py-2 text-sm text-gray-700">{event.reaction || 'N/A'}</td>
                              <td className="px-4 py-2 text-sm text-gray-700">{event.outcome || 'N/A'}</td>
                              <td className="px-4 py-2 text-sm text-gray-700">{event.seriousness || 'N/A'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Discontinuations */}
                {result.regulatoryRisks.discontinuations && result.regulatoryRisks.discontinuations.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Product Discontinuations</h4>
                    <div className="space-y-3">
                      {result.regulatoryRisks.discontinuations.map((discontinuation, index) => (
                        <div key={index} className="border border-orange-200 rounded p-3 bg-orange-50">
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-medium text-orange-900">{discontinuation.product}</span>
                            <span className="text-sm text-orange-700">{discontinuation.date || 'Date unknown'}</span>
                          </div>
                          <p className="text-sm text-orange-800">{discontinuation.reason || 'No reason specified'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Regulatory Data Available</h3>
                <p className="text-gray-600">Regulatory risk assessment data was not found for this query.</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Trade & Market Tab */}
        <TabsContent value="trade" className="mt-0">
          <div className="space-y-6">
            {result.tradeAnalysis ? (
              <>
                {/* Overall Assessment */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="w-6 h-6 text-blue-600" />
                    <h3 className="text-lg font-semibold text-gray-900">
                      Trade & Market Analysis
                    </h3>
                  </div>
                  <p className="text-gray-700 mb-4">{result.tradeAnalysis.overallAssessment}</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-900">Countries Analyzed:</span>
                      <span className="ml-2 text-gray-700">{result.tradeAnalysis.countries.length}</span>
                    </div>
                    {result.tradeAnalysis.tariffSummary && (
                      <div>
                        <span className="font-medium text-gray-900">Tariff Summary:</span>
                        <span className="ml-2 text-gray-700">{result.tradeAnalysis.tariffSummary}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Country Data Table */}
                {result.tradeAnalysis.countries && result.tradeAnalysis.countries.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Country-Specific Trade Data</h4>
                    <div className="overflow-x-auto">
                      <table className="min-w-full border border-gray-200 rounded">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Country</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">HS Code</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Tariff Rate</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Trade Value</th>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Key Insights</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.tradeAnalysis.countries.map((country, index) => (
                            <tr key={index} className="border-t border-gray-200">
                              <td className="px-4 py-2 text-sm font-medium text-gray-900">{country.name}</td>
                              <td className="px-4 py-2 text-sm text-gray-700">{country.hsCode}</td>
                              <td className="px-4 py-2 text-sm text-gray-700">
                                {country.tariffRate !== null ? `${(country.tariffRate * 100).toFixed(1)}%` : 'N/A'}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-700">{country.tradeValue || country.exportValue || 'N/A'}</td>
                              <td className="px-4 py-2 text-sm text-gray-700 max-w-xs truncate">
                                {country.insights ? country.insights.slice(0, 1).join('; ') : 'N/A'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Trade Barriers */}
                {result.tradeAnalysis.barriers && result.tradeAnalysis.barriers.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4 text-red-900">Trade Barriers</h4>
                    <div className="space-y-2">
                      {result.tradeAnalysis.barriers.map((barrier, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-sm text-red-800">{barrier}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Market Opportunities */}
                {result.tradeAnalysis.opportunities && result.tradeAnalysis.opportunities.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4 text-green-900">Market Opportunities</h4>
                    <div className="space-y-2">
                      {result.tradeAnalysis.opportunities.map((opportunity, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-sm text-green-800">{opportunity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Market Insights */}
                {result.tradeAnalysis.marketInsights && result.tradeAnalysis.marketInsights.length > 0 && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h4 className="text-md font-semibold text-gray-900 mb-4">Market Insights</h4>
                    <div className="space-y-2">
                      {result.tradeAnalysis.marketInsights.map((insight, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded">
                          <Sparkles className="w-4 h-4 text-blue-600" />
                          <span className="text-sm text-blue-800">{insight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-gray-50 rounded-lg p-8 text-center">
                <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Trade Data Available</h3>
                <p className="text-gray-600">Trade and market analysis data was not found for this query.</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Sources Tab */}
        <TabsContent value="sources" className="mt-0 pt-6">
          <div className="space-y-4">
            <div className="max-h-[60vh] overflow-y-auto space-y-2">
              {displayedSources.map((source, index) => (
                <div key={index} className="p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h4 className="font-normal text-sm text-gray-900 mb-1.5">{source.title}</h4>
                      <a 
                        href={source.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                      >
                        {new URL(source.url).hostname}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      {source.date && (
                        <p className="text-xs text-gray-500 mt-1">{new Date(source.date).toLocaleDateString()}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        {/* Details Tab */}
        <TabsContent value="details" className="mt-0 pt-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Query Breakdown
            </h3>
            <Accordion type="single" collapsible className="w-full">
              {accumulatedData?.subQueries.map((subQuery, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{index + 1}</Badge>
                      <span className="font-medium">{subQuery.query}</span>
                      <Badge variant="secondary" className="ml-auto">
                        {subQuery.resultCount} results
                      </Badge>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-2 pt-2">
                      {subQuery.results.map((result, rIndex) => (
                        <div key={`${index}-${rIndex}`} className="p-3 bg-white rounded border border-gray-200">
                          <h5 className="font-medium text-sm text-gray-900 mb-1">{result.title}</h5>
                          <a 
                            href={result.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-xs text-purple-600 hover:text-purple-700 flex items-center gap-1"
                          >
                            {result.url}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                          {result.snippet && (
                            <p className="text-xs text-gray-600 mt-2">{result.snippet}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SearchResults;
