import { huggingFaceService } from './huggingface';
import { googleAIService } from './google-ai';

type AIProvider = 'google' | 'huggingface' | 'fallback';

export class UnifiedAIService {
  private primaryProvider: AIProvider = 'google'; // Default to Google Gemini
  
  constructor() {
    // Auto-detect best available provider
    this.detectBestProvider();
  }

  private async detectBestProvider(): Promise<void> {
    // Check Google AI first (better free tier)
    if (process.env.GOOGLE_AI_API_KEY && process.env.GOOGLE_AI_API_KEY !== 'your-google-ai-api-key-here') {
      this.primaryProvider = 'google';
      console.log('🤖 Primary AI Provider: Google Gemini');
      return;
    }
    
    // Fallback to Hugging Face
    if (process.env.HF_API_KEY && process.env.HF_API_KEY !== 'your-hugging-face-api-key-here') {
      this.primaryProvider = 'huggingface';
      console.log('🤖 Primary AI Provider: Hugging Face');
      return;
    }
    
    // Use smart fallbacks
    this.primaryProvider = 'fallback';
    console.log('🤖 Primary AI Provider: Smart Fallbacks (No API keys configured)');
  }

  async generateTitle(topic: string): Promise<string> {
    const providers: AIProvider[] = [this.primaryProvider, 'google', 'huggingface', 'fallback'];
    
    for (const provider of providers) {
      try {
        console.log(`🎯 Trying ${provider} for title generation...`);
        
        switch (provider) {
          case 'google':
            if (process.env.GOOGLE_AI_API_KEY && process.env.GOOGLE_AI_API_KEY !== 'your-google-ai-api-key-here') {
              const result = await googleAIService.generateTitle(topic);
              if (result && !result.includes('The Ultimate Guide to Modern Development')) {
                console.log(`✅ Success with ${provider}`);
                return result;
              } else {
                console.warn(`🚫 ${provider} returned fallback response, trying next provider`);
              }
            }
            break;
            
          case 'huggingface':
            if (process.env.HF_API_KEY && process.env.HF_API_KEY !== 'your-hugging-face-api-key-here') {
              const result = await huggingFaceService.generateTitle(topic);
              if (result && !result.includes('The Ultimate Guide to Modern Development')) {
                console.log(`✅ Success with ${provider}`);
                return result;
              } else {
                console.warn(`🚫 ${provider} returned fallback response, trying next provider`);
              }
            }
            break;
            
          case 'fallback':
            console.log(`⚠️  Using smart fallbacks for title`);
            const fallbackTitles = googleAIService.generateFallbackTitles(topic);
            return fallbackTitles[0] || `The Ultimate Guide to ${topic}`;
        }
      } catch (error) {
        console.log(`❌ ${provider} failed for title generation`);
        continue;
      }
    }
    
    // Final fallback
    return `The Ultimate Guide to ${topic}`;
  }

  async generateOutline(title: string): Promise<string[]> {
    const providers: AIProvider[] = [this.primaryProvider, 'google', 'huggingface', 'fallback'];
    
    for (const provider of providers) {
      try {
        console.log(`📝 Trying ${provider} for outline generation...`);
        
        switch (provider) {
          case 'google':
            if (process.env.GOOGLE_AI_API_KEY && process.env.GOOGLE_AI_API_KEY !== 'your-google-ai-api-key-here') {
              const result = await googleAIService.generateOutline(title);
              if (result && result.length >= 4) {
                console.log(`✅ Success with ${provider}`);
                return result;
              }
            }
            break;
            
          case 'huggingface':
            if (process.env.HF_API_KEY && process.env.HF_API_KEY !== 'your-hugging-face-api-key-here') {
              const result = await huggingFaceService.generateOutline(title);
              if (result && result.length >= 4) {
                console.log(`✅ Success with ${provider}`);
                return result;
              }
            }
            break;
            
          case 'fallback':
            console.log(`⚠️  Using smart fallbacks for outline`);
            return googleAIService.generateFallbackOutline(title);
        }
      } catch (error) {
        console.log(`❌ ${provider} failed for outline generation`);
        continue;
      }
    }
    
    // Final fallback
    return googleAIService.generateFallbackOutline(title);
  }

  async generateDraft(title: string, outline: string[]): Promise<string> {
    const providers: AIProvider[] = [this.primaryProvider, 'google', 'huggingface', 'fallback'];
    
    for (const provider of providers) {
      try {
        console.log(`📄 Trying ${provider} for draft generation...`);
        
        switch (provider) {
          case 'google':
            if (process.env.GOOGLE_AI_API_KEY && process.env.GOOGLE_AI_API_KEY !== 'your-google-ai-api-key-here') {
              const result = await googleAIService.generateDraft(title, outline);
              if (result && result.length > 200) {
                console.log(`✅ Success with ${provider}`);
                return result;
              }
            }
            break;
            
          case 'huggingface':
            if (process.env.HF_API_KEY && process.env.HF_API_KEY !== 'your-hugging-face-api-key-here') {
              const result = await huggingFaceService.generateDraft(title, outline);
              if (result && result.length > 200) {
                console.log(`✅ Success with ${provider}`);
                return result;
              }
            }
            break;
            
          case 'fallback':
            console.log(`⚠️  Using smart fallbacks for draft`);
            let content = `# ${title}\\n\\n`;
            content += `This comprehensive guide covers everything you need to know about ${title.toLowerCase()}. Whether you're just starting out or looking to deepen your knowledge, this article provides valuable insights and practical advice.\\n\\n`;
            
            outline.forEach((section, index) => {
              content += `## ${section}\\n\\n`;
              content += googleAIService.generateFallbackSectionContent(section, title);
            });
            
            return content;
        }
      } catch (error) {
        console.log(`❌ ${provider} failed for draft generation`);
        continue;
      }
    }
    
    // Final fallback
    let content = `# ${title}\\n\\n`;
    outline.forEach((section, index) => {
      content += `## ${index + 1}. ${section}\\n\\n`;
      content += `This section covers important aspects of ${section.toLowerCase()}. Here you would find detailed information, examples, and practical insights.\\n\\n`;
    });
    return content;
  }

  async generateEmbedding(text: string): Promise<number[]> {
    // Try Hugging Face first for embeddings (better for this use case)
    if (process.env.HF_API_KEY && process.env.HF_API_KEY !== 'your-hugging-face-api-key-here') {
      try {
        return await huggingFaceService.generateEmbedding(text);
      } catch (error) {
        console.log(`❌ Hugging Face embeddings failed`);
      }
    }
    
    // Fallback to Google AI
    if (process.env.GOOGLE_AI_API_KEY && process.env.GOOGLE_AI_API_KEY !== 'your-google-ai-api-key-here') {
      try {
        return await googleAIService.generateEmbedding(text);
      } catch (error) {
        console.log(`❌ Google AI embeddings failed`);
      }
    }
    
    // Final fallback to mock embeddings
    console.log(`⚠️  Using mock embeddings`);
    return googleAIService.generateEmbedding(text);
  }

  chunkText(text: string, maxLength: number = 500): string[] {
    return googleAIService.chunkText(text, maxLength);
  }

  // Utility methods for fallbacks
  generateFallbackTitles(topic: string): string[] {
    return googleAIService.generateFallbackTitles(topic);
  }

  generateFallbackOutline(title: string): string[] {
    return googleAIService.generateFallbackOutline(title);
  }
}

export const aiService = new UnifiedAIService();