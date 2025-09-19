import { createWorker } from 'tesseract.js';

class OCRService {
  constructor() {
    this.worker = null;
  }

  async initializeWorker() {
    if (!this.worker) {
      this.worker = await createWorker('eng', 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            console.log('OCR Progress:', Math.round(m.progress * 100) + '%');
          }
        }
      });
    }
    return this.worker;
  }

  async extractTextFromImage(imageFile) {
    try {
      const worker = await this.initializeWorker();
      const { data: { text, confidence } } = await worker.recognize(imageFile);
      return { 
        text: text.trim(), 
        confidence, 
        success: true,
        pagesProcessed: 1
      };
    } catch (error) {
      console.error('OCR Error:', error);
      return { 
        text: '', 
        confidence: 0, 
        success: false, 
        error: error.message,
        pagesProcessed: 0
      };
    }
  }

  // Convert PDF to images using built-in browser APIs
  async convertPDFPagesToImages(pdfFile) {
    try {
      // Create a URL for the PDF file
      const pdfUrl = URL.createObjectURL(pdfFile);
      
      // Create an iframe to load the PDF
      const iframe = document.createElement('iframe');
      iframe.src = pdfUrl;
      iframe.style.width = '800px';
      iframe.style.height = '1000px';
      iframe.style.position = 'absolute';
      iframe.style.left = '-9999px';
      document.body.appendChild(iframe);

      // Wait for iframe to load
      await new Promise((resolve) => {
        iframe.onload = resolve;
      });

      // Create canvas to capture PDF content
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 800;
      canvas.height = 1000;

      // Wait a bit for PDF to render
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Convert iframe content to canvas (this captures the rendered PDF)
      try {
        // Use html2canvas-like approach for capturing
        const rect = iframe.getBoundingClientRect();
        ctx.drawWindow && ctx.drawWindow(window, rect.left, rect.top, rect.width, rect.height, "rgb(255,255,255)");
        
        const imageDataUrl = canvas.toDataURL('image/png');
        
        // Clean up
        document.body.removeChild(iframe);
        URL.revokeObjectURL(pdfUrl);
        
        return {
          images: [{ pageNum: 1, imageData: imageDataUrl }],
          success: true
        };
      } catch (captureError) {
        // Fallback: Ask user to take screenshot or convert manually
        document.body.removeChild(iframe);
        URL.revokeObjectURL(pdfUrl);
        
        return {
          images: [],
          success: false,
          error: 'PDF rendering not supported in this browser. Please convert PDF to image first.'
        };
      }
    } catch (error) {
      return {
        images: [],
        success: false,
        error: `PDF processing failed: ${error.message}`
      };
    }
  }

  // Alternative PDF processing using FileReader and manual conversion
  async processPDFAsDataURL(pdfFile) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const arrayBuffer = e.target.result;
          
          // Create a blob URL for the PDF
          const blob = new Blob([arrayBuffer], { type: 'application/pdf' });
          const pdfUrl = URL.createObjectURL(blob);
          
          // Open PDF in new window for manual screenshot (as fallback)
          const pdfWindow = window.open(pdfUrl, '_blank', 'width=800,height=1000');
          
          setTimeout(() => {
            URL.revokeObjectURL(pdfUrl);
            if (pdfWindow) pdfWindow.close();
          }, 5000);
          
          resolve({
            success: false,
            error: 'PDF opened in new window. Please take a screenshot and upload as an image for OCR validation.',
            pdfUrl: pdfUrl
          });
        } catch (error) {
          reject({
            success: false,
            error: `PDF processing error: ${error.message}`
          });
        }
      };
      
      reader.onerror = () => {
        reject({
          success: false,
          error: 'Failed to read PDF file'
        });
      };
      
      reader.readAsArrayBuffer(pdfFile);
    });
  }

  async extractTextFromPDF(pdfFile) {
    try {
      // Try to convert PDF to images
      const conversion = await this.convertPDFPagesToImages(pdfFile);
      
      if (conversion.success && conversion.images.length > 0) {
        let fullText = '';
        let totalConfidence = 0;
        let pageCount = 0;

        // Process each page image with OCR
        for (const page of conversion.images) {
          const result = await this.extractTextFromImage(page.imageData);
          
          if (result.success) {
            fullText += `Page ${page.pageNum}:\n${result.text}\n\n`;
            totalConfidence += result.confidence;
            pageCount++;
          }
        }

        const avgConfidence = pageCount > 0 ? totalConfidence / pageCount : 0;
        return { 
          text: fullText.trim(), 
          confidence: avgConfidence, 
          success: true,
          pagesProcessed: pageCount
        };
      } else {
        // Fallback to manual conversion approach
        const fallbackResult = await this.processPDFAsDataURL(pdfFile);
        return {
          text: '',
          confidence: 0,
          success: false,
          error: fallbackResult.error,
          pagesProcessed: 0,
          needsManualConversion: true
        };
      }
    } catch (error) {
      console.error('PDF OCR Error:', error);
      return { 
        text: '', 
        confidence: 0, 
        success: false, 
        error: `PDF processing failed: ${error.message}`,
        pagesProcessed: 0,
        needsManualConversion: true
      };
    }
  }

  async extractTextFromFile(file) {
    const fileType = file.type;
    
    if (fileType.includes('image/')) {
      return await this.extractTextFromImage(file);
    } else if (fileType.includes('pdf')) {
      return await this.extractTextFromPDF(file);
    } else {
      return { 
        text: '', 
        confidence: 0, 
        success: false, 
        error: 'Unsupported file type. Please use images (JPG, PNG) or PDF files.',
        pagesProcessed: 0
      };
    }
  }

  // Enhanced comparison function
  compareWithFormData(extractedText, formData, fieldMappings) {
    const results = {
      matches: [],
      mismatches: [],
      suggestions: [],
      overallScore: 0
    };

    const cleanText = extractedText.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ');
    
    let totalChecks = 0;
    let successfulMatches = 0;

    Object.entries(fieldMappings).forEach(([field, searchTerms]) => {
      if (!formData[field]) return;

      const userValue = formData[field].toString().toLowerCase().trim();
      if (!userValue) return;

      totalChecks++;

      // Direct match check
      const directMatch = cleanText.includes(userValue);
      
      // Check for partial matches (for names, numbers, etc.)
      const words = userValue.split(/\s+/);
      const partialMatches = words.filter(word => 
        word.length > 2 && cleanText.includes(word)
      ).length;
      
      const partialMatchRatio = words.length > 0 ? partialMatches / words.length : 0;

      // Check alternative search terms with context
      const contextMatches = searchTerms.some(term => {
        const termLower = term.toLowerCase();
        const termIndex = cleanText.indexOf(termLower);
        if (termIndex === -1) return false;
        
        // Check if user value appears near the search term
        const contextWindow = cleanText.substring(
          Math.max(0, termIndex - 50),
          Math.min(cleanText.length, termIndex + termLower.length + 50)
        );
        
        return contextWindow.includes(userValue);
      });

      if (directMatch || contextMatches) {
        results.matches.push({
          field,
          userValue: formData[field],
          found: true,
          confidence: directMatch ? 'high' : 'medium',
          matchType: directMatch ? 'direct' : 'contextual'
        });
        successfulMatches++;
      } else if (partialMatchRatio >= 0.5) {
        // Partial match found
        const matchedWords = words.filter(word => 
          word.length > 2 && cleanText.includes(word)
        );
        
        results.suggestions.push({
          field,
          userValue: formData[field],
          suggestedValue: `Partial match found: ${matchedWords.join(', ')}`,
          confidence: 'medium',
          matchRatio: Math.round(partialMatchRatio * 100) + '%'
        });
        successfulMatches += 0.5; // Partial credit
      } else {
        // Look for similar patterns (numbers, dates, etc.)
        const similarPattern = this.findSimilarPattern(cleanText, userValue, field);
        
        if (similarPattern) {
          results.suggestions.push({
            field,
            userValue: formData[field],
            suggestedValue: similarPattern,
            confidence: 'low',
            matchType: 'pattern'
          });
        } else {
          results.mismatches.push({
            field,
            userValue: formData[field],
            found: false,
            confidence: 'low'
          });
        }
      }
    });

    results.overallScore = totalChecks > 0 ? (successfulMatches / totalChecks) * 100 : 0;
    return results;
  }

  findSimilarPattern(text, userValue, field) {
    // Enhanced pattern matching for different field types
    if (field === 'year' && /^\d{4}$/.test(userValue)) {
      const yearMatches = text.match(/\b(19|20)\d{2}\b/g);
      return yearMatches ? `Found years: ${[...new Set(yearMatches)].join(', ')}` : null;
    }
    
    if (field === 'contact' && /^\d+$/.test(userValue)) {
      const phoneMatches = text.match(/\b\d{8,12}\b/g);
      return phoneMatches ? `Found numbers: ${[...new Set(phoneMatches)].join(', ')}` : null;
    }
    
    if (field === 'revenue' && /^\d+/.test(userValue)) {
      const amountMatches = text.match(/\b\d{3,}\b/g);
      return amountMatches ? `Found amounts: ${[...new Set(amountMatches)].join(', ')}` : null;
    }
    
    // Fuzzy matching for text fields
    const words = text.split(/\s+/);
    const userWords = userValue.split(/\s+/);
    
    for (const word of words) {
      for (const userWord of userWords) {
        if (userWord.length > 3 && this.calculateSimilarity(word, userWord) > 0.7) {
          return word;
        }
      }
    }
    
    return null;
  }

  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

// Export singleton instance
export default new OCRService();
