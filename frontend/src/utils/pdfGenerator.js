// Puppeteer-based PDF generation via backend API

// Backend API endpoint for PDF generation
const API_URL = 'http://localhost:3001'; // Direct URL to backend

/**
 * Generate PDF from search result data using Puppeteer backend
 */
export const generatePDF = async (result) => {
  try {
    const { query, summary, sources, metadata } = result;
    
    // Handle missing query (e.g., from cached results)
    const queryText = query || 'Research Report';
    const safeQuery = typeof queryText === 'string' ? queryText : 'Research Report';

    console.log('[PDF] Requesting PDF generation from backend...');

    // Use XMLHttpRequest instead of fetch to avoid third-party script interception
    const pdfBlob = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', `${API_URL}/api/generate-pdf`, true);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.responseType = 'blob';
      xhr.timeout = 120000; // 2 minutes timeout for PDF generation
      
      xhr.onload = function() {
        if (xhr.status === 200) {
          const contentType = xhr.getResponseHeader('Content-Type');
          if (contentType && contentType.includes('application/pdf')) {
            resolve(xhr.response);
          } else {
            reject(new Error('Server did not return a PDF file'));
          }
        } else {
          reject(new Error(`PDF generation failed with status ${xhr.status}`));
        }
      };
      
      xhr.onerror = function() {
        reject(new Error('Network error during PDF generation'));
      };
      
      xhr.ontimeout = function() {
        reject(new Error('PDF generation timed out'));
      };
      
      xhr.send(JSON.stringify({
        markdownContent: summary,
        metadata: {
          query: safeQuery,
          timestamp: metadata?.timestamp || new Date().toISOString(),
          queriesExecuted: metadata?.queriesExecuted || 0,
          resultsRetrieved: metadata?.resultsRetrieved || 0
        },
        sources: sources || []
      }));
    });

    // Create properly typed blob
    const typedBlob = new Blob([pdfBlob], { type: 'application/pdf' });
    
    console.log('PDF Blob size:', typedBlob.size, 'bytes');
    console.log('PDF Blob type:', typedBlob.type);

    // Download PDF with safe filename
    const url = window.URL.createObjectURL(typedBlob);
    const link = document.createElement('a');
    link.href = url;
    const safeFilename = safeQuery.substring(0, 30).replace(/[^a-z0-9]/gi, '_');
    link.download = `entropy_research_${safeFilename}_${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    console.log('[OK] PDF downloaded successfully');
    return true;
  } catch (error) {
    console.error('[ERROR] PDF generation error:', error);
    throw error;
  }
};

export default generatePDF;
