import { Embedding } from '../models';
import { huggingFaceService } from './huggingface';
import type { Types } from 'mongoose';

export class EmbeddingService {
  async generateAndStoreEmbeddings(postId: string | Types.ObjectId, content: string): Promise<void> {
    try {
      // Clean the content - remove markdown formatting
      const cleanContent = this.cleanMarkdown(content);
      
      // Chunk the content into smaller pieces
      const chunks = huggingFaceService.chunkText(cleanContent, 400);
      
      console.log(`Generating embeddings for ${chunks.length} chunks...`);
      
      // Delete existing embeddings for this post
      await Embedding.deleteMany({ postId });
      
      // Generate and store embeddings for each chunk
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        
        if (!chunk) continue; // Skip undefined chunks
        
        try {
          console.log(`Processing chunk ${i + 1}/${chunks.length}...`);
          
          // Generate embedding for this chunk
          const embedding = await huggingFaceService.generateEmbedding(chunk);
          
          // Store in database
          await Embedding.create({
            postId,
            chunk,
            embedding
          });
          
          // Small delay to avoid rate limiting
          if (i < chunks.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        } catch (error) {
          console.error(`Error processing chunk ${i + 1}:`, error);
          // Continue with other chunks even if one fails
        }
      }
      
      console.log(`Successfully generated embeddings for post ${postId}`);
    } catch (error) {
      console.error('Error generating embeddings:', error);
      throw error;
    }
  }

  async searchSimilarContent(query: string, limit: number = 5): Promise<Array<{
    postId: Types.ObjectId;
    chunk: string;
    similarity: number;
  }>> {
    try {
      // Generate embedding for the query
      const queryEmbedding = await huggingFaceService.generateEmbedding(query);
      
      // Get all embeddings from database
      const allEmbeddings = await Embedding.find({}).populate('postId');
      
      // Calculate similarities
      const similarities = allEmbeddings.map(embedding => ({
        postId: embedding.postId,
        chunk: embedding.chunk,
        similarity: this.cosineSimilarity(queryEmbedding, embedding.embedding)
      }));
      
      // Sort by similarity and return top results
      return similarities
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, limit);
    } catch (error) {
      console.error('Error searching similar content:', error);
      throw error;
    }
  }

  private cleanMarkdown(content: string): string {
    return content
      // Remove markdown headers
      .replace(/^#{1,6}\s+/gm, '')
      // Remove markdown bold/italic
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/_(.+?)_/g, '$1')
      // Remove markdown links
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      // Remove markdown code blocks
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      // Remove extra whitespace
      .replace(/\n\s*\n/g, '\n')
      .trim();
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      console.warn('Vector lengths do not match for similarity calculation');
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      const aVal = a[i];
      const bVal = b[i];
      
      if (aVal !== undefined && bVal !== undefined) {
        dotProduct += aVal * bVal;
        normA += aVal * aVal;
        normB += bVal * bVal;
      }
    }

    if (normA === 0 || normB === 0) {
      return 0;
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}

export const embeddingService = new EmbeddingService();