const puppeteer = require('puppeteer');
const MarkdownIt = require('markdown-it');

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true
});

// Custom renderer for tables to add wrapper div
const defaultTableOpen = md.renderer.rules.table_open || function(tokens, idx, options, env, self) {
  return self.renderToken(tokens, idx, options);
};

md.renderer.rules.table_open = function(tokens, idx, options, env, self) {
  return '<div class="table-wrapper">' + defaultTableOpen(tokens, idx, options, env, self);
};

const defaultTableClose = md.renderer.rules.table_close || function(tokens, idx, options, env, self) {
  return self.renderToken(tokens, idx, options);
};

md.renderer.rules.table_close = function(tokens, idx, options, env, self) {
  return defaultTableClose(tokens, idx, options, env, self) + '</div>';
};

/**
 * Generate HTML template with homepage-matching gradient theme
 */
function createHtmlTemplate(title, markdownHtml, metadata) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        @page {
          size: A4;
          margin: 0;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #000000;
          background: #ffffff;
          padding: 0;
          margin: 0;
        }

        .page {
          width: 210mm;
          min-height: 297mm;
          padding: 30mm 25mm 25mm 25mm;
          margin: 0 auto;
          background: #ffffff;
        }

        /* Header Styling - Hidden */
        .header {
          display: none;
        }

        .document-title {
          display: none;
        }

        .metadata-bar {
          display: none;
        }

        /* Content Styles */
        .content {
          background: #ffffff;
          padding: 25px;
          margin-top: 0;
        }

        /* Heading Styles */
        h1 {
          font-size: 20px;
          font-weight: 700;
          color: #000000;
          margin-top: 30px;
          margin-bottom: 15px;
          padding-bottom: 10px;
          padding-top: 5px;
          border-bottom: 2px solid #000000;
        }

        h1:first-child {
          margin-top: 0;
        }

        h2 {
          font-size: 16px;
          font-weight: 600;
          color: #000000;
          margin-top: 25px;
          margin-bottom: 12px;
          padding-left: 12px;
          padding-top: 3px;
          padding-bottom: 3px;
          border-left: 4px solid #000000;
        }

        h3 {
          font-size: 14px;
          font-weight: 600;
          color: #000000;
          margin-top: 16px;
          margin-bottom: 8px;
        }

        h4 {
          font-size: 12px;
          font-weight: 600;
          color: #000000;
          margin-top: 12px;
          margin-bottom: 6px;
        }

        /* Paragraph and Text */
        p {
          margin-bottom: 12px;
          margin-top: 8px;
          font-size: 11px;
          line-height: 1.7;
          color: #000000;
          text-align: justify;
        }

        strong, b {
          font-weight: 600;
          color: #000000;
        }

        em, i {
          font-style: italic;
          color: #000000;
        }

        /* Lists */
        ul, ol {
          margin-left: 25px;
          margin-bottom: 15px;
          margin-top: 10px;
          font-size: 11px;
        }

        li {
          margin-bottom: 6px;
          color: #000000;
          line-height: 1.5;
        }

        li::marker {
          color: #000000;
        }

        /* Tables */
        .table-wrapper {
          width: 100%;
          overflow-x: auto;
          margin: 20px 0;
        }

        table {
          width: 100%;
          table-layout: fixed;
          border-collapse: collapse;
          background: white;
          border: 1px solid #cccccc;
          font-size: 8px;
        }

        thead {
          background: #000000;
        }

        th {
          color: #ffffff;
          padding: 6px 8px;
          text-align: left;
          font-weight: 600;
          font-size: 8px;
          border: none;
          word-wrap: break-word;
          overflow-wrap: break-word;
          hyphens: auto;
        }

        td {
          padding: 5px 8px;
          border-bottom: 1px solid #cccccc;
          font-size: 8px;
          color: #000000;
          word-wrap: break-word;
          overflow-wrap: break-word;
          hyphens: auto;
          max-width: 0;
        }

        tbody tr:nth-child(odd) {
          background-color: #f5f5f5;
        }

        tbody tr:hover {
          background-color: #eeeeee;
        }

        tbody tr:last-child td {
          border-bottom: 2px solid #000000;
        }

        /* Responsive table sizing based on column count */
        table th:first-child,
        table td:first-child {
          padding-left: 10px;
        }

        table th:last-child,
        table td:last-child {
          padding-right: 10px;
        }

        /* Smaller font for tables with many columns */
        table tr > *:nth-child(5) ~ * {
          font-size: 7px;
          padding: 4px 6px;
        }

        /* Code Blocks */
        code {
          background-color: #f5f5f5;
          padding: 2px 5px;
          border-radius: 3px;
          font-family: 'Courier New', monospace;
          font-size: 9px;
          color: #000000;
          border: 1px solid #cccccc;
        }

        pre {
          background: #f5f5f5;
          color: #000000;
          padding: 12px;
          border-radius: 6px;
          overflow-x: auto;
          margin: 12px 0;
          font-family: 'Courier New', monospace;
          font-size: 9px;
          line-height: 1.4;
          border-left: 3px solid #000000;
        }

        pre code {
          background: transparent;
          color: #000000;
          padding: 0;
          border: none;
        }

        /* Blockquotes */
        blockquote {
          border-left: 4px solid #000000;
          padding: 10px 15px;
          margin: 12px 0;
          background: #f5f5f5;
          border-radius: 0 6px 6px 0;
          font-style: italic;
          color: #000000;
          font-size: 11px;
        }

        /* Horizontal Rule */
        hr {
          border: none;
          border-top: 2px solid #cccccc;
          margin: 20px 0;
        }

        /* Links */
        a {
          color: #000000;
          text-decoration: underline;
          font-size: 10px;
        }

        a:hover {
          color: #000000;
        }

        /* Footer */
        .footer {
          margin-top: 30px;
          padding-top: 15px;
          border-top: 2px solid #cccccc;
          text-align: center;
          font-size: 9px;
          color: #666666;
          background: #f5f5f5;
          padding: 12px;
          border-radius: 6px;
        }

        /* Citation Boxes */
        .citation {
          background: #f5f5f5;
          border-left: 3px solid #000000;
          padding: 8px 12px;
          margin: 10px 0;
          font-size: 9px;
          color: #000000;
          border-radius: 0 4px 4px 0;
        }

        /* Print Optimization */
        @media print {
          .page {
            page-break-inside: avoid;
          }

          h1, h2, h3 {
            page-break-after: avoid;
          }

          table, figure, img {
            page-break-inside: avoid;
          }

          ul, ol {
            page-break-inside: avoid;
          }
        }
      </style>
    </head>
    <body>
      <div class="page">
        <div class="document-title">
          <h1>PHARMACEUTICAL RESEARCH REPORT</h1>
          <div class="document-subtitle">Comprehensive Market Analysis</div>
        </div>
        
        <div class="header">
          <div class="report-title">Entropy Research Report</div>
          <div class="report-subtitle">${title}</div>
        </div>

        <div class="metadata-bar">
          <span><strong>Generated:</strong> ${metadata.date}</span>
          <span><strong>Sub-queries:</strong> ${metadata.queries}</span>
          <span><strong>Sources:</strong> ${metadata.sources}</span>
        </div>

        <div class="content">
          ${markdownHtml}
        </div>

        <div class="footer">
          <p><strong>Entropy AI Research Platform</strong> • Generated on ${metadata.date}</p>
          <p>This document was automatically generated based on multi-source research analysis</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Generate PDF from markdown content using Puppeteer
 */
async function generatePdfFromMarkdown(markdownContent, metadata, outputPath) {
  let browser;
  
  try {
    console.log('[START] Starting PDF generation with Puppeteer...');
    
    // Convert markdown to HTML
    const markdownHtml = md.render(markdownContent);
    
    // Create HTML template
    const htmlContent = createHtmlTemplate(
      metadata.query || 'Research Report',
      markdownHtml,
      {
        date: new Date(metadata.timestamp).toLocaleString(),
        queries: metadata.queriesExecuted || 0,
        sources: metadata.resultsRetrieved || 0
      }
    );

    // Launch Puppeteer
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });

    const page = await browser.newPage();

    // Set viewport
    await page.setViewport({
      width: 1200,
      height: 1600,
      deviceScaleFactor: 2
    });

    // Set content
    await page.setContent(htmlContent, {
      waitUntil: 'networkidle0'
    });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: {
        top: '0mm',
        bottom: '0mm',
        left: '0mm',
        right: '0mm'
      },
      printBackground: true,
      preferCSSPageSize: true
    });

    await browser.close();
    console.log('[OK] PDF generated successfully');
    
    return pdfBuffer;

  } catch (error) {
    if (browser) {
      await browser.close();
    }
    console.error('[ERROR] PDF generation error:', error);
    throw error;
  }
}

module.exports = { generatePdfFromMarkdown };
