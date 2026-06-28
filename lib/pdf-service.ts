/**
 * Extracts text content from PDF file (browser only)
 * Uses pdfjs-dist for PDF text extraction with fallback methods
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  // This function is only meant to run in browser
  if (typeof window === 'undefined') {
    throw new Error('PDF extraction only works in browser environment')
  }

  try {
    // Dynamically import pdfjs-dist
    const pdfjsLib = await import('pdfjs-dist')
    
    // Set up worker from CDN for pdfjs-dist v4.x
    const pdfVersion = '4.8.69'
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfVersion}/pdf.worker.min.mjs`
    
    console.log('[v0] PDF.js worker configured, reading file...')
    
    const arrayBuffer = await file.arrayBuffer()
    console.log('[v0] File read as ArrayBuffer, size:', arrayBuffer.byteLength)
    
    // Create loading task
    const loadingTask = pdfjsLib.getDocument({
      data: arrayBuffer,
      useSystemFonts: true,
    })
    
    const pdf = await loadingTask.promise
    console.log('[v0] PDF loaded, pages:', pdf.numPages)
    
    let fullText = ''
    
    // Extract text from each page (limit to first 15 pages for detailed analysis)
    const numPages = Math.min(pdf.numPages, 15)
    
    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      
      // Preserve some structure by grouping text by position
      let pageText = ''
      let lastY: number | null = null
      
      for (const item of textContent.items) {
        const textItem = item as { str: string; transform: number[] }
        const text = textItem.str
        const y = textItem.transform[5]
        
        // Add line breaks when Y position changes significantly (new line)
        if (lastY !== null && Math.abs(y - lastY) > 5) {
          pageText += '\n'
        }
        pageText += text + ' '
        lastY = y
      }
      
      fullText += pageText + '\n\n'
    }
    
    console.log('[v0] Text extraction complete, total length:', fullText.length)
    return fullText.trim()
  } catch (error) {
    console.error('[v0] Error extracting PDF:', error)
    // Try alternative extraction method
    return await extractTextFallback(file)
  }
}

/**
 * Fallback text extraction using FileReader and basic text matching
 */
async function extractTextFallback(file: File): Promise<string> {
  console.log('[v0] Trying fallback extraction method...')
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = () => {
      try {
        const text = reader.result as string
        // Extract readable text from PDF raw content
        // PDFs contain text streams that can sometimes be read directly
        const textMatches = text.match(/\(([^)]+)\)/g) || []
        const extractedText = textMatches
          .map((m) => m.slice(1, -1))
          .filter((t) => t.length > 2 && /[a-zA-Z]/.test(t))
          .join(' ')
        
        if (extractedText.length > 50) {
          console.log('[v0] Fallback extracted text length:', extractedText.length)
          resolve(extractedText)
        } else {
          // If we can't extract text, return a placeholder that will trigger default topics
          console.log('[v0] Fallback could not extract meaningful text')
          resolve('')
        }
      } catch (e) {
        reject(e)
      }
    }
    
    reader.onerror = () => reject(reader.error)
    reader.readAsText(file)
  })
}

/**
 * Parses topics from text content using intelligent pattern matching
 * This provides a local fallback when AI is not available
 */
export function parseTopicsFromText(text: string): Array<{
  name: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  estimatedHours: number
}> {
  const lines = text.split('\n').filter((l) => l.trim().length > 0)
  const topics: Array<{
    name: string
    difficulty: 'Easy' | 'Medium' | 'Hard'
    estimatedHours: number
  }> = []

  // Patterns for detecting chapters, sections, topics
  const chapterPatterns = [
    /^(chapter|unit|module|part|section|lesson|topic|week)\s*[\d:.\-\s]+(.+)/i,
    /^(\d+[\.\)]\s*)(.+)/,
    /^([IVXLCDM]+[\.\)]\s*)(.+)/i, // Roman numerals
    /^([a-z][\.\)]\s*)(.+)/i, // Letter prefixes
  ]

  for (const line of lines) {
    const trimmed = line.trim()
    
    // Skip short lines, headers, metadata
    if (trimmed.length < 5 || trimmed.length > 200) continue
    if (/^(copyright|instructor|email|phone|office|syllabus|course|professor|ta\s|teaching)/i.test(trimmed)) continue
    if (/^(page|date|time|location|room|credits?|prerequisite)/i.test(trimmed)) continue

    for (const pattern of chapterPatterns) {
      const match = trimmed.match(pattern)
      if (match) {
        const topicName = match[2]?.trim() || match[1]?.trim() || trimmed
        
        // Skip if too short or already exists
        if (topicName.length < 3) continue
        if (topics.some((t) => t.name.toLowerCase() === topicName.toLowerCase())) continue

        // Estimate difficulty based on keywords
        const lower = topicName.toLowerCase()
        let difficulty: 'Easy' | 'Medium' | 'Hard' = 'Medium'
        let estimatedHours = 4

        if (/introduction|basics|fundamental|overview|getting started|beginner/i.test(lower)) {
          difficulty = 'Easy'
          estimatedHours = 2
        } else if (/advanced|complex|optimization|analysis|theorem|proof|derivation/i.test(lower)) {
          difficulty = 'Hard'
          estimatedHours = 8
        }

        topics.push({
          name: topicName.charAt(0).toUpperCase() + topicName.slice(1),
          difficulty,
          estimatedHours,
        })
        break
      }
    }

    // Limit topics
    if (topics.length >= 20) break
  }

  // If no structured topics found, extract from capitalized lines
  if (topics.length < 3) {
    const capitalizedLines = lines
      .filter((l) => {
        const t = l.trim()
        return (
          t.length > 5 &&
          t.length < 100 &&
          /^[A-Z]/.test(t) &&
          !/^(the|a|an|this|that|these|those|in|on|at|by|for|with|copyright|page)/i.test(t)
        )
      })
      .slice(0, 10)

    for (const line of capitalizedLines) {
      if (!topics.some((t) => t.name.toLowerCase() === line.trim().toLowerCase())) {
        topics.push({
          name: line.trim(),
          difficulty: 'Medium',
          estimatedHours: 4,
        })
      }
    }
  }

  // Always return at least some generic topics
  if (topics.length === 0) {
    return [
      { name: 'Introduction and Overview', difficulty: 'Easy', estimatedHours: 2 },
      { name: 'Core Concepts', difficulty: 'Medium', estimatedHours: 5 },
      { name: 'Advanced Topics', difficulty: 'Hard', estimatedHours: 8 },
    ]
  }

  return topics.slice(0, 20)
}
