import { DocumentChunk } from '@/types/database';
import { CONFIG } from '../config';

export class ChunkingService {
  private maxChunkSize: number;
  private overlapSize: number;

  constructor() {
    this.maxChunkSize = CONFIG.chunking.maxChunkSize;
    this.overlapSize = CONFIG.chunking.overlapSize;
  }

  /**
   * Split document into hierarchical chunks by Article/Section
   */
  chunkByHierarchy(content: string, fileName: string): DocumentChunk[] {
    const chunks: DocumentChunk[] = [];
    
    // Try to split by articles first
    const articlePattern = /Article\s+(\d+[A-Za-z]?)[:\s]+(.*?)(?=Article\s+\d+|$)/gi;
    const articles = Array.from(content.matchAll(articlePattern));

    if (articles.length > 0) {
      articles.forEach((articleMatch, articleIndex) => {
        const articleNumber = articleMatch[1];
        const articleContent = articleMatch[2];

        // Try to split article into sections
        const sectionPattern = /Section\s+(\d+[A-Za-z]?)[:\s]+(.*?)(?=Section\s+\d+|$)/gi;
        const sections = Array.from(articleContent.matchAll(sectionPattern));

        if (sections.length > 0) {
          sections.forEach((sectionMatch, sectionIndex) => {
            const sectionNumber = sectionMatch[1];
            const sectionContent = sectionMatch[2].trim();

            // Further split large sections if needed
            const sectionChunks = this.splitLargeText(sectionContent);
            sectionChunks.forEach((chunkContent, chunkIndex) => {
              chunks.push({
                content: chunkContent,
                metadata: {
                  article: articleNumber,
                  section: sectionNumber,
                  chunk_index: chunks.length,
                  fileName,
                },
              });
            });
          });
        } else {
          // No sections, split article content directly
          const articleChunks = this.splitLargeText(articleContent.trim());
          articleChunks.forEach((chunkContent, chunkIndex) => {
            chunks.push({
              content: chunkContent,
              metadata: {
                article: articleNumber,
                chunk_index: chunks.length,
                fileName,
              },
            });
          });
        }
      });
    } else {
      // No article structure, use basic chunking
      const basicChunks = this.basicChunk(content);
      basicChunks.forEach((chunkContent, index) => {
        chunks.push({
          content: chunkContent,
          metadata: {
            chunk_index: index,
            fileName,
          },
        });
      });
    }

    return chunks;
  }

  /**
   * Split large text into smaller chunks with overlap
   */
  private splitLargeText(text: string): string[] {
    if (text.length <= this.maxChunkSize) {
      return [text];
    }

    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      let end = start + this.maxChunkSize;

      // Try to break at sentence boundary
      if (end < text.length) {
        const sentenceEnd = this.findSentenceBoundary(text, end);
        if (sentenceEnd > start) {
          end = sentenceEnd;
        }
      }

      chunks.push(text.slice(start, end).trim());
      start = end - this.overlapSize;
    }

    return chunks;
  }

  /**
   * Find the nearest sentence boundary
   */
  private findSentenceBoundary(text: string, position: number): number {
    const searchRange = 100; // Look 100 chars before and after
    const start = Math.max(0, position - searchRange);
    const end = Math.min(text.length, position + searchRange);
    const segment = text.slice(start, end);

    // Look for sentence terminators
    const terminators = ['. ', '.\n', '! ', '!\n', '? ', '?\n'];
    let bestPosition = -1;
    let bestDistance = Infinity;

    for (const terminator of terminators) {
      const index = segment.lastIndexOf(terminator, position - start);
      if (index !== -1) {
        const actualPosition = start + index + terminator.length;
        const distance = Math.abs(actualPosition - position);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestPosition = actualPosition;
        }
      }
    }

    return bestPosition > start ? bestPosition : position;
  }

  /**
   * Basic chunking without hierarchy
   */
  basicChunk(text: string): string[] {
    const paragraphs = text.split(/\n\s*\n/);
    const chunks: string[] = [];
    let currentChunk = '';

    for (const paragraph of paragraphs) {
      if ((currentChunk + paragraph).length > this.maxChunkSize && currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = paragraph;
      } else {
        currentChunk += (currentChunk ? '\n\n' : '') + paragraph;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk.trim());
    }

    return chunks;
  }
}

// Singleton instance
export const chunkingService = new ChunkingService();

