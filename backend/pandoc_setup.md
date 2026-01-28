# Pandoc + LaTeX Setup for PDF Generation

This guide explains how to set up Pandoc with LaTeX for professional PDF generation in the Entropy Multi-Agent System.

## Why Pandoc + LaTeX?

**Advantages over Puppeteer:**
- Professional typography and formatting
- Proper document structure with heading hierarchy
- Automatic table of contents generation
- PDF bookmarks for navigation
- Consistent margins and spacing
- Better handling of complex documents
- Industry-standard output quality

**Disadvantages:**
- Requires additional system dependencies
- Larger installation size
- Slightly longer generation time (1-3 seconds)

## Installation

### Fedora Linux

```bash
# Install Pandoc
sudo dnf install pandoc

# Install XeLaTeX and required TeX packages
sudo dnf install texlive-xetex \
                 texlive-collection-latexrecommended \
                 texlive-collection-fontsrecommended \
                 texlive-titlesec \
                 texlive-fancyhdr \
                 texlive-bookmark

# Verify installation
pandoc --version
xelatex --version
```

### Ubuntu/Debian

```bash
# Install Pandoc
sudo apt-get update
sudo apt-get install pandoc

# Install XeLaTeX and required TeX packages
sudo apt-get install texlive-xetex \
                     texlive-latex-recommended \
                     texlive-fonts-recommended \
                     texlive-latex-extra

# Verify installation
pandoc --version
xelatex --version
```

### macOS

```bash
# Install Pandoc
brew install pandoc

# Install MacTeX (includes XeLaTeX)
brew install --cask mactex

# Or install BasicTeX (smaller)
brew install --cask basictex
sudo tlmgr update --self
sudo tlmgr install titlesec fancyhdr bookmark

# Verify installation
pandoc --version
xelatex --version
```

## System Requirements

**Disk Space:**
- Pandoc: ~50 MB
- Full TeX Live: ~4-5 GB
- BasicTeX (minimal): ~500 MB

**Memory:**
- Minimum: 1 GB RAM
- Recommended: 2 GB+ RAM for large documents

## Testing the Installation

Run the test script to verify everything works:

```bash
cd /home/beast/Documents/Hackathons/Entropy/backend
node test-pdf-agent.js
```

Expected output:
```
Testing PDF Agent with Pandoc + LaTeX

============================================================
Starting PDF generation...

[PDF-WORKER] Starting task: generate_pdf
[PDF-WORKER] Generating PDF with Pandoc + LaTeX...
[PDF-WORKER] Content length: 2847 characters
[PDF-WORKER] Executing: pandoc "..." -f markdown -t pdf ...
[PDF-WORKER] PDF generated: 127.45 KB
[PDF-WORKER] Task completed successfully

============================================================
SUCCESS: PDF Generated
============================================================
Size: 127.45 KB
Buffer Length: 130508 bytes
Path: /home/beast/Documents/Hackathons/Entropy/backend/temp/report_1730816746123.pdf

PDF Features:
- Professional LaTeX formatting
- Table of contents with bookmarks
- Proper heading hierarchy
- 2.5cm margins on all sides
- Numbered sections and subsections
- Clickable links and references
- Title page with query information

Saved test PDF to: /home/beast/Documents/Hackathons/Entropy/backend/test-report.pdf
You can now open this file to inspect the PDF quality.

Test complete!
```

## PDF Features

The generated PDFs include:

1. **Title Page**
   - Document title
   - Subtitle
   - Author
   - Date
   - Research query (in boxed format)

2. **Table of Contents**
   - Automatically generated from headings
   - Clickable page numbers
   - Up to 3 levels deep (H1, H2, H3)

3. **Document Body**
   - Numbered sections (1, 1.1, 1.1.1)
   - Professional typography
   - 2.5cm margins on all sides
   - 1.2x line spacing
   - 11pt font size

4. **Headers and Footers**
   - Page numbers in top right
   - Section name in top left
   - Horizontal rule separator

5. **PDF Bookmarks**
   - Hierarchical navigation
   - Clickable in PDF readers
   - Automatically numbered

6. **Hyperlinks**
   - Blue colored links
   - Clickable URLs
   - Internal document references

## Template Customization

The LaTeX template is located at:
```
backend/templates/research-report.tex
```

You can customize:
- Margins (geometry package)
- Font sizes (fontsize variable)
- Line spacing (linestretch)
- Colors (linkcolor, urlcolor)
- Header/footer format (fancyhdr package)
- Section numbering depth (secnumdepth)

## Troubleshooting

### Error: "pandoc: command not found"

Install Pandoc:
```bash
sudo dnf install pandoc
```

### Error: "xelatex not found"

Install XeLaTeX:
```bash
sudo dnf install texlive-xetex
```

### Error: "File `titlesec.sty' not found"

Install missing LaTeX packages:
```bash
sudo dnf install texlive-titlesec texlive-fancyhdr
```

### Error: "Font not found"

The template uses system fonts. If Liberation Serif/Mono are not available, they will fall back to defaults. To use specific fonts:

```bash
# List available fonts
fc-list : family | sort | uniq

# Install Liberation fonts (if needed)
sudo dnf install liberation-fonts
```

### PDF generation is slow

First-time LaTeX compilation caches fonts and packages. Subsequent generations will be faster (~1-2 seconds).

### Temporary files not cleaned up

Check the temp directory:
```bash
ls backend/temp/
```

Clean manually if needed:
```bash
rm backend/temp/report_*.md
rm backend/temp/report_*.pdf
```

## Performance Comparison

| Method | Generation Time | File Size | Quality |
|--------|----------------|-----------|---------|
| Puppeteer | 2-4 seconds | 80-150 KB | Good |
| Pandoc + LaTeX | 1-3 seconds | 100-200 KB | Excellent |

LaTeX produces slightly larger files but with significantly better typography and structure.

## Integration with Multi-Agent System

The PDF agent automatically:

1. Generates YAML frontmatter from metadata
2. Creates temporary markdown file
3. Executes Pandoc with LaTeX template
4. Returns PDF buffer for HTTP response
5. Cleans up temporary files

No manual intervention required.

## API Usage

```javascript
// Generate PDF from report
const result = await masterAgent.generatePDF(report);

// Result contains:
{
  success: true,
  data: {
    buffer: Buffer,        // PDF file as buffer
    size: 130508,         // Size in bytes
    sizeKB: "127.45",     // Size in KB
    outputPath: "..."     // Temporary file path
  }
}
```

## Fallback Strategy

If Pandoc is not available, the system can fall back to Puppeteer:

1. Check if `pandoc` command exists
2. If yes: use Pandoc + LaTeX
3. If no: use Puppeteer (requires `puppeteer` npm package)

To implement fallback, modify `pdf-agent.js`:

```javascript
async checkPandocAvailable() {
  try {
    await execAsync('which pandoc');
    return true;
  } catch {
    return false;
  }
}
```

## Conclusion

Pandoc + LaTeX provides professional-grade PDF generation suitable for pharmaceutical research reports. The setup takes ~10-15 minutes but delivers significantly better output quality compared to browser-based rendering.

**Recommended for:**
- Production environments
- Client-facing reports
- Long-term document archival
- Professional presentations

**System Status:** Production Ready
