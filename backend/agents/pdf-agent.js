/**
 * PDF Generator Worker Agent
 * Converts research reports to professional PDF documents using Pandoc + LaTeX
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');
const execAsync = promisify(exec);

class PDFAgent {
  constructor(agentId = 'pdf-worker', options = {}) {
    this.agentId = agentId;
    this.status = 'idle';
    this.currentTask = null;
    this.maxColumnsPerTable = options.maxColumnsPerTable || 4; // Configurable max columns
  }

  /**
   * Main agent execution method
   */
  async execute(task) {
    this.status = 'working';
    this.currentTask = task;
    
    console.log(`[${this.agentId.toUpperCase()}] Starting task: ${task.type}`);
    
    try {
      let result;
      
      switch (task.type) {
        case 'generate_pdf':
          result = await this.generatePDF(task.markdownContent, task.metadata, task.outputPath);
          break;
        case 'generate_report_pdf':
          result = await this.generateReportPDF(task.report, task.outputPath);
          break;
        default:
          throw new Error(`Unknown task type: ${task.type}`);
      }
      
      this.status = 'idle';
      this.currentTask = null;
      
      console.log(`[${this.agentId.toUpperCase()}] Task completed successfully`);
      
      return {
        success: true,
        agentId: this.agentId,
        data: result,
        timestamp: new Date().toISOString()
      };
      
    } catch (error) {
      this.status = 'error';
      console.error(`[${this.agentId.toUpperCase()}] Error:`, error.message);
      
      return {
        success: false,
        agentId: this.agentId,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Preprocess markdown to handle large tables
   */
  preprocessMarkdownTables(markdown) {
    // Split by tables (between pipes)
    const lines = markdown.split('\n');
    const processedLines = [];
    let inTable = false;
    let tableLines = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const isTableLine = line.trim().startsWith('|') && line.trim().endsWith('|');
      
      if (isTableLine) {
        if (!inTable) {
          inTable = true;
          tableLines = [];
        }
        tableLines.push(line);
      } else {
        if (inTable) {
          // Process the accumulated table
          const processedTable = this.processLargeTable(tableLines);
          processedLines.push(...processedTable);
          inTable = false;
          tableLines = [];
        }
        processedLines.push(line);
      }
    }
    
    // Handle table at end of document
    if (inTable && tableLines.length > 0) {
      const processedTable = this.processLargeTable(tableLines);
      processedLines.push(...processedTable);
    }
    
    return processedLines.join('\n');
  }
  
  /**
   * Escape LaTeX special characters in text
   */
  escapeLatex(text) {
    if (!text) return text;
    return text
      .replace(/\\/g, '\\textbackslash{}')
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/_/g, '\\_')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\^/g, '\\textasciicircum{}');
  }
  
  /**
   * Smart text abbreviation and truncation
   */
  smartTruncate(text, maxLength) {
    if (!text || text.length <= maxLength) return text;
    
    // Common abbreviations for pharmaceutical/medical text
    const abbreviations = {
      'recommended': 'rec.',
      'Recommended': 'Rec.',
      'designation': 'desig.',
      'Designation': 'Desig.',
      'monitoring': 'monitor.',
      'Monitoring': 'Monitor.',
      'engagement': 'engage.',
      'surveillance': 'surveill.',
      'mitigation': 'mitig.',
      'immunosuppression': 'immunosupp.',
      'Immunosuppression': 'Immunosupp.',
      'regulatory': 'reg.',
      'Regulatory': 'Reg.',
      'long-term': 'LT',
      'post-marketing': 'post-mkt',
      'Risk Evaluation and Mitigation Strategy': 'REMS',
      'New Drug Application': 'NDA',
      'Food and Drug Administration': 'FDA',
      'possible': 'poss.',
      'required': 'req.',
      'breakthrough': 'breakthr.',
      'Breakthrough': 'Breakthr.',
      'formulation': 'formul.',
      'Formulation': 'Formul.',
      'opportunities': 'opps.',
      'Opportunities': 'Opps.',
      'pharmacodynamics': 'PD',
      'Pharmacodynamics': 'PD',
      'pharmacokinetics': 'PK',
      'Pharmacokinetics': 'PK'
    };
    
    let abbreviated = text;
    for (const [full, abbr] of Object.entries(abbreviations)) {
      abbreviated = abbreviated.replace(new RegExp(full, 'g'), abbr);
    }
    
    // If still too long, add line breaks at natural points
    if (abbreviated.length > maxLength) {
      // Try to break at semicolons or parentheses
      if (abbreviated.includes(';') || abbreviated.includes('(')) {
        abbreviated = abbreviated
          .replace(/;\s*/g, '; <br/>')
          .replace(/\(([^)]+)\)/g, '<br/>($1)');
      }
      
      // Final truncate if still needed
      if (abbreviated.length > maxLength * 1.5) {
        abbreviated = abbreviated.substring(0, maxLength - 3) + '...';
      }
    }
    
    return abbreviated;
  }
  
  /**
   * Process large tables by splitting into 4-column chunks with reference column
   */
  processLargeTable(tableLines) {
    if (tableLines.length < 2) return tableLines;
    
    const headerLine = tableLines[0];
    const separatorLine = tableLines[1];
    const dataLines = tableLines.slice(2);
    
    // Parse header cells
    const headerCells = headerLine.split('|').map(cell => cell.trim()).filter(c => c);
    const colCount = headerCells.length;
    const rowCount = dataLines.length;
    
    console.log(`[${this.agentId.toUpperCase()}] Processing table (${colCount}x${rowCount})`);
    
    // If table has maxColumns or fewer columns, process normally
    if (colCount <= this.maxColumnsPerTable) {
      return this.processSimpleTable(tableLines, 150);
    }
    
    // Split wide tables into multiple maxColumns tables
    // First column is repeated as reference in each split
    const result = [];
    const maxColsPerTable = this.maxColumnsPerTable;
    const referenceColIndex = 0; // First column as reference
    
    // Calculate number of splits needed (excluding reference column)
    const dataColumns = colCount - 1;
    const splits = Math.ceil(dataColumns / (maxColsPerTable - 1));
    
    console.log(`[${this.agentId.toUpperCase()}] Splitting into ${splits} tables`);
    
    for (let splitIdx = 0; splitIdx < splits; splitIdx++) {
      if (splitIdx > 0) {
        result.push(''); // Add spacing between tables
      }
      
      // Determine column indices for this split
      const startCol = 1 + splitIdx * (maxColsPerTable - 1);
      const endCol = Math.min(startCol + (maxColsPerTable - 1), colCount);
      const splitColIndices = [referenceColIndex, ...Array.from({length: endCol - startCol}, (_, i) => startCol + i)];
      
      // Build header for this split
      const splitHeader = '| ' + splitColIndices.map(i => this.escapeLatex(headerCells[i])).join(' | ') + ' |';
      
      // Build separator (adjust based on number of columns in split)
      const splitSeparator = '| ' + splitColIndices.map(() => '---').join(' | ') + ' |';
      
      result.push(splitHeader);
      result.push(splitSeparator);
      
      // Process data rows
      dataLines.forEach(line => {
        const cells = line.split('|').map(cell => cell.trim()).filter(c => c);
        if (cells.length >= colCount) {
          const splitCells = splitColIndices.map(i => {
            const cell = cells[i] || '';
            const truncated = this.smartTruncate(cell, 150);
            return this.escapeLatex(truncated);
          });
          result.push('| ' + splitCells.join(' | ') + ' |');
        }
      });
    }
    
    return result;
  }
  
  /**
   * Process simple tables with truncation only
   */
  processSimpleTable(tableLines, maxCellLength) {
    const result = [];
    
    tableLines.forEach(line => {
      const cells = line.split('|').map(cell => cell.trim());
      const processedCells = cells.map(cell => {
        if (!cell || cell.match(/^-+$/)) return cell; // Skip empty or separator
        const truncated = this.smartTruncate(cell, maxCellLength);
        return this.escapeLatex(truncated);
      });
      result.push('| ' + processedCells.filter(c => c).join(' | ') + ' |');
    });
    
    return result;
  }
  
  /**
   * Generate PDF from markdown content using Pandoc + LaTeX
   */
  async generatePDF(markdownContent, metadata = {}, outputPath = null) {
    try {
      console.log(`[${this.agentId.toUpperCase()}] Generating PDF with Pandoc + LaTeX...`);
      console.log(`[${this.agentId.toUpperCase()}] Content length: ${markdownContent.length} characters`);
      
      // Preprocess markdown to handle large tables
      const processedMarkdown = this.preprocessMarkdownTables(markdownContent);
      
      // Create temporary files
      const tempDir = path.join(__dirname, '../temp');
      await fs.mkdir(tempDir, { recursive: true });
      
      const timestamp = Date.now();
      const tempMdPath = path.join(tempDir, `report_${timestamp}.md`);
      const tempPdfPath = outputPath || path.join(tempDir, `report_${timestamp}.pdf`);
      
      // Add YAML frontmatter to markdown
      const yamlFrontmatter = this.generateYAMLFrontmatter(metadata);
      const fullMarkdown = yamlFrontmatter + '\n\n' + processedMarkdown;
      
      // Write markdown file
      await fs.writeFile(tempMdPath, fullMarkdown, 'utf8');
      
      // Get template path
      const templatePath = path.join(__dirname, '../templates/research-report.tex');
      
      // Build Pandoc command with better markdown handling
      const pandocCmd = [
        'pandoc',
        `"${tempMdPath}"`,
        '-f', 'markdown+pipe_tables+grid_tables',
        '-t', 'pdf',
        '--pdf-engine=xelatex',
        `--template="${templatePath}"`,
        '--standalone',
        '--number-sections',
        '--toc',
        '--toc-depth=3',
        '-o', `"${tempPdfPath}"`,
        '-V', 'linkcolor:blue',
        '-V', 'urlcolor:blue',
        '-V', 'tables=true',
        '--wrap=auto'
      ].join(' ');
      
      console.log(`[${this.agentId.toUpperCase()}] Executing: ${pandocCmd}`);
      
      // Execute Pandoc
      await execAsync(pandocCmd);
      
      // Read generated PDF
      const pdfBuffer = await fs.readFile(tempPdfPath);
      
      // Clean up temporary markdown file
      await fs.unlink(tempMdPath).catch(() => {});
      
      // Only delete PDF if it was temporary
      if (!outputPath) {
        await fs.unlink(tempPdfPath).catch(() => {});
      }
      
      const sizeKB = (pdfBuffer.length / 1024).toFixed(2);
      console.log(`[${this.agentId.toUpperCase()}] PDF generated: ${sizeKB} KB`);
      
      return {
        buffer: pdfBuffer,
        size: pdfBuffer.length,
        sizeKB: sizeKB,
        metadata: metadata,
        outputPath: tempPdfPath
      };
      
    } catch (error) {
      throw new Error(`PDF generation failed: ${error.message}`);
    }
  }
  
  /**
   * Generate YAML frontmatter for Pandoc
   */
  generateYAMLFrontmatter(metadata) {
    const yaml = [
      '---',
      `title: "${metadata.title || metadata.query || 'Drug Repurposing Research Report'}"`,
      `subtitle: "Comprehensive 12-Stage Pharmaceutical Research Intelligence"`,
      `author: "Entropy Multi-Agent Research System"`,
      `date: "${metadata.date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}"`,
      `query: "${metadata.query || ''}"`,
      'documentclass: article',
      'papersize: a4',
      'geometry:',
      '  - top=2.5cm',
      '  - bottom=2.5cm',
      '  - left=2.5cm',
      '  - right=2.5cm',
      '  - headheight=14pt',
      'linestretch: 1.2',
      'fontsize: 11pt',
      'linkcolor: blue',
      'urlcolor: blue',
      'toc: true',
      'toc-depth: 3',
      'toc-title: "Table of Contents"',
      'header-includes: |',
      '  \\usepackage{longtable}',
      '  \\usepackage{booktabs}',
      '  \\usepackage{array}',
      '  \\usepackage{tabularx}',
      '  \\setlength{\\LTleft}{0pt}',
      '  \\setlength{\\LTright}{0pt}',
      '  \\setlength{\\tabcolsep}{4pt}',
      '  \\renewcommand{\\arraystretch}{1.2}',
      '---'
    ];
    
    return yaml.join('\n');
  }

  /**
   * Generate PDF from structured report object
   */
  async generateReportPDF(report, outputPath = null) {
    try {
      // Convert report object to markdown
      let markdown = this.reportToMarkdown(report);
      
      const metadata = {
        query: report.query || 'Research Report',
        timestamp: report.timestamp || new Date().toISOString(),
        agent: 'Entropy Multi-Agent System'
      };
      
      return await this.generatePDF(markdown, metadata, outputPath);
      
    } catch (error) {
      throw new Error(`Report PDF generation failed: ${error.message}`);
    }
  }

  /**
   * Convert report object to markdown format
   */
  reportToMarkdown(report) {
    let markdown = '';
    
    // Title
    markdown += `# ${report.query || 'Research Report'}\n\n`;
    
    // Metadata
    markdown += `**Generated**: ${report.timestamp || new Date().toISOString()}\n\n`;
    markdown += `---\n\n`;
    
    // Summary
    if (report.summary) {
      markdown += `## Executive Summary\n\n`;
      markdown += `${report.summary}\n\n`;
    }
    
    // DrugBank Data
    if (report.drugbank && report.drugbank.data && report.drugbank.data.resultCount > 0) {
      markdown += `## DrugBank Results\n\n`;
      markdown += `Found ${report.drugbank.data.resultCount} drugs:\n\n`;
      
      report.drugbank.data.results.forEach((drug, idx) => {
        markdown += `### ${idx + 1}. ${drug.name}\n\n`;
        markdown += `- **DrugBank ID**: ${drug.drugbank_id}\n`;
        if (drug.indication) {
          markdown += `- **Indication**: ${drug.indication}\n`;
        }
        if (drug.mechanism_of_action) {
          markdown += `- **Mechanism**: ${drug.mechanism_of_action}\n`;
        }
        markdown += `\n`;
      });
    }
    
    // PubChem Data
    if (report.pubchem && report.pubchem.data && report.pubchem.data.found) {
      markdown += `## Chemical Structure Data\n\n`;
      markdown += `**Compound**: ${report.pubchem.data.drugName}\n`;
      markdown += `**PubChem CID**: ${report.pubchem.data.compoundId}\n\n`;
      
      if (report.pubchem.data.properties) {
        const props = report.pubchem.data.properties;
        markdown += `### Molecular Properties\n\n`;
        if (props.molecular) {
          markdown += `- **Formula**: ${props.molecular.formula}\n`;
          markdown += `- **Weight**: ${props.molecular.weight}\n`;
        }
        markdown += `\n`;
      }
      
      if (report.pubchem.data.images) {
        markdown += `### Structure Images\n\n`;
        markdown += `- 2D Structure: ${report.pubchem.data.images.structure2D.png}\n`;
        markdown += `- 3D Viewer: ${report.pubchem.data.images.structure3D.viewer}\n\n`;
      }
    }

    // Regulatory Risks (openFDA)
    if (report.regulatoryRisks) {
      markdown += `## Regulatory Risk Assessment\n\n`;
      markdown += `**Risk Level**: ${report.regulatoryRisks.riskLevel.toUpperCase()}\n\n`;
      markdown += `**Summary**: ${report.regulatoryRisks.riskSummary}\n\n`;

      if (report.regulatoryRisks.recalls && report.regulatoryRisks.recalls.length > 0) {
        markdown += `### Product Recalls\n\n`;
        markdown += `| Date | Classification | Reason |\n`;
        markdown += `|------|----------------|--------|\n`;
        report.regulatoryRisks.recalls.slice(0, 5).forEach(recall => {
          markdown += `| ${recall.date || 'N/A'} | ${recall.classification || 'N/A'} | ${recall.reason || 'N/A'} |\n`;
        });
        markdown += `\n`;
      }

      if (report.regulatoryRisks.adverseEvents && report.regulatoryRisks.adverseEvents.length > 0) {
        markdown += `### Adverse Events (${report.regulatoryRisks.adverseEvents.length} reported)\n\n`;
        markdown += `| Date | Reaction | Outcome | Seriousness |\n`;
        markdown += `|------|----------|---------|-------------|\n`;
        report.regulatoryRisks.adverseEvents.slice(0, 10).forEach(event => {
          markdown += `| ${event.date || 'N/A'} | ${event.reaction || 'N/A'} | ${event.outcome || 'N/A'} | ${event.seriousness || 'N/A'} |\n`;
        });
        markdown += `\n`;
      }

      if (report.regulatoryRisks.discontinuations && report.regulatoryRisks.discontinuations.length > 0) {
        markdown += `### Product Discontinuations\n\n`;
        report.regulatoryRisks.discontinuations.slice(0, 5).forEach(discontinuation => {
          markdown += `- **${discontinuation.product}**: ${discontinuation.reason || 'No reason specified'} (${discontinuation.date || 'Date unknown'})\n`;
        });
        markdown += `\n`;
      }
    }

    // Trade & Market Analysis (WITS)
    if (report.tradeAnalysis) {
      markdown += `## Trade & Market Analysis\n\n`;
      markdown += `**Countries Analyzed**: ${report.tradeAnalysis.countries.length}\n\n`;
      markdown += `**Overall Assessment**: ${report.tradeAnalysis.overallAssessment}\n\n`;

      if (report.tradeAnalysis.tariffSummary) {
        markdown += `### Tariff Analysis\n\n`;
        markdown += `${report.tradeAnalysis.tariffSummary}\n\n`;
      }

      if (report.tradeAnalysis.countries && report.tradeAnalysis.countries.length > 0) {
        markdown += `### Country-Specific Data\n\n`;
        markdown += `| Country | HS Code | Tariff Rate | Trade Value | Key Insights |\n`;
        markdown += `|---------|---------|-------------|-------------|--------------|\n`;
        report.tradeAnalysis.countries.slice(0, 10).forEach(country => {
          const tariffRate = country.tariffRate !== null ? `${(country.tariffRate * 100).toFixed(1)}%` : 'N/A';
          const tradeValue = country.tradeValue || country.exportValue || 'N/A';
          const insights = country.insights ? country.insights.slice(0, 1).join('; ') : 'N/A';
          markdown += `| ${country.name} | ${country.hsCode} | ${tariffRate} | ${tradeValue} | ${insights} |\n`;
        });
        markdown += `\n`;
      }

      if (report.tradeAnalysis.barriers && report.tradeAnalysis.barriers.length > 0) {
        markdown += `### Trade Barriers\n\n`;
        report.tradeAnalysis.barriers.forEach(barrier => {
          markdown += `- ${barrier}\n`;
        });
        markdown += `\n`;
      }

      if (report.tradeAnalysis.opportunities && report.tradeAnalysis.opportunities.length > 0) {
        markdown += `### Market Opportunities\n\n`;
        report.tradeAnalysis.opportunities.forEach(opportunity => {
          markdown += `- ${opportunity}\n`;
        });
        markdown += `\n`;
      }

      if (report.tradeAnalysis.marketInsights && report.tradeAnalysis.marketInsights.length > 0) {
        markdown += `### Market Insights\n\n`;
        report.tradeAnalysis.marketInsights.slice(0, 5).forEach(insight => {
          markdown += `- ${insight}\n`;
        });
        markdown += `\n`;
      }
    }
    
    // Sources
    if (report.sources && report.sources.length > 0) {
      markdown += `## Sources\n\n`;
      report.sources.forEach((source, idx) => {
        markdown += `${idx + 1}. [${source.title}](${source.url})\n`;
      });
      markdown += `\n`;
    }
    
    markdown += `---\n\n`;
    markdown += `*Generated by Entropy Multi-Agent Research System*\n`;
    
    return markdown;
  }

  /**
   * Get agent status
   */
  getStatus() {
    return {
      agentId: this.agentId,
      status: this.status,
      currentTask: this.currentTask
    };
  }
}

module.exports = PDFAgent;
