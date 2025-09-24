import { GoogleGenerativeAI } from '@google/generative-ai';

interface GoogleAIConfig {
  apiKey: string;
  models: {
    textGeneration: string;
    embedding: string;
  };
}

export class GoogleAIService {
  private genAI: GoogleGenerativeAI | null = null;
  private config: GoogleAIConfig | null = null;
  private initialized = false;

  private initialize(): void {
    if (this.initialized) return;

    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey || apiKey === 'your-google-ai-api-key-here') {
      console.warn('⚠️  GOOGLE_AI_API_KEY not configured. AI features will use fallback responses.');
      this.initialized = true;
      return;
    }

    this.config = {
      apiKey,
      models: {
        textGeneration: 'gemini-1.5-flash',
        embedding: 'embedding-001' // Google's embedding model
      }
    };

    this.genAI = new GoogleGenerativeAI(apiKey);
    this.initialized = true;
    console.log('✅ Google AI service initialized successfully');
  }

  private isConfigured(): boolean {
    this.initialize();
    return this.genAI !== null && this.config !== null;
  }

  async generateText(prompt: string, options?: {
    maxTokens?: number;
    temperature?: number;
  }): Promise<string> {
    if (!this.isConfigured()) {
      return `Generated content for: ${prompt.substring(0, 50)}...`;
    }

    try {
      const model = this.genAI!.getGenerativeModel({ 
        model: this.config!.models.textGeneration,
        generationConfig: {
          maxOutputTokens: options?.maxTokens || 100,
          temperature: options?.temperature || 0.7,
        }
      });

      console.log(`🤖 Generating text with Google Gemini...`);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (text && text.trim()) {
        console.log(`✅ Successfully generated text with Google Gemini`);
        return text.trim();
      }

      throw new Error('Empty response from Gemini');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error(`❌ Google Gemini failed:`, errorMessage);
      console.warn(`🔄 Falling back to generic content for prompt: "${prompt.substring(0, 100)}..."`);
      return this.generateFallbackContent(prompt);
    }
  }

  private generateFallbackContent(prompt: string): string {
    console.log(`🎭 Generating fallback content for prompt: "${prompt.substring(0, 100)}..."`);
    const topic = prompt.toLowerCase();
    
    let extractedTopic = '';
    if (topic.includes('write') && topic.includes('about')) {
      const match = prompt.match(/about[:\\s]+"?([^".\\n]+)"?/i);
      extractedTopic = match?.[1]?.trim() || '';
    }
    
    if (topic.includes('title')) {
      console.log(`📝 Using title fallback template`);
      return 'The Complete Guide to Modern Development';
    } 
    else if (topic.includes('outline')) {
      console.log(`📋 Using outline fallback template`);
      return 'This is a comprehensive outline covering the key aspects of the topic.';
    }
    else if (topic.includes('introduction') || topic.includes('intro')) {
      console.log(`🚀 Using introduction fallback template`);
      const subject = extractedTopic || 'this topic';
      return `Welcome to our comprehensive guide on ${subject}. In this article, we'll explore the essential aspects, practical applications, and key insights that will help you understand and master this subject. Whether you're a beginner or looking to deepen your knowledge, this guide provides valuable information and actionable advice.`;
    }
    else if (topic.includes('detailed paragraph') || topic.includes('section')) {
      console.log(`📄 Using section fallback template`);
      const subject = extractedTopic || 'this topic';
      return `This section provides in-depth coverage of ${subject}, offering practical insights and real-world applications. Understanding these concepts is crucial for anyone looking to excel in this area. Key considerations include best practices, common challenges, and proven strategies that have been tested and refined over time.`;
    }
    else {
      console.log(`📝 Using generic fallback template`);
      const subject = extractedTopic || prompt.substring(0, 100);
      return `This is comprehensive content about ${subject}. This section contains detailed information, practical examples, and valuable insights that provide readers with a thorough understanding of the topic and its applications.`;
    }
  }

  public generateFallbackTitles(topic: string): string[] {
    console.log(`🎯 Generating fallback title suggestions for topic: "${topic}"`);
    const cleanTopic = topic.trim();
    
    const templates = [
      `The Ultimate Guide to ${cleanTopic}`,
      `${cleanTopic}: A Complete Beginner's Guide`,
      `Everything You Need to Know About ${cleanTopic}`,
      `${cleanTopic} Tips and Insights for 2024`,
      `Mastering ${cleanTopic}: Essential Strategies`
    ];
    
    if (cleanTopic.toLowerCase().includes('india')) {
      templates.push(`Living in India: Cultural Insights and Practical Tips`);
      templates.push(`India Travel Guide: What Every Visitor Should Know`);
    }
    
    if (cleanTopic.toLowerCase().includes('ai') || cleanTopic.toLowerCase().includes('artificial intelligence')) {
      templates.push(`AI Revolution: How Technology is Changing Everything`);
      templates.push(`Artificial Intelligence in 2024: Trends and Applications`);
    }
    
    return templates.slice(0, 5);
  }

  public generateFallbackOutline(title: string): string[] {
    console.log(`📋 Generating fallback outline for title: "${title}"`);
    const cleanTitle = title.toLowerCase();
    
    if (cleanTitle.includes('india') || cleanTitle.includes('living')) {
      return [
        'Introduction to Living in India',
        'Cultural Understanding and Adaptation',
        'Housing and Accommodation Options',
        'Cost of Living and Budgeting',
        'Healthcare and Safety Considerations',
        'Transportation and Getting Around',
        'Work and Business Opportunities',
        'Food, Lifestyle, and Social Integration'
      ];
    }
    
    if (cleanTitle.includes('ai') || cleanTitle.includes('artificial intelligence')) {
      return [
        'Introduction to Artificial Intelligence',
        'Types and Categories of AI',
        'Machine Learning Fundamentals',
        'Real-World AI Applications',
        'Tools and Technologies',
        'Benefits and Limitations',
        'Future Trends and Developments',
        'Getting Started with AI Projects'
      ];
    }
    
    if (cleanTitle.includes('guide') || cleanTitle.includes('tutorial')) {
      return [
        'Getting Started: The Basics',
        'Essential Concepts and Terminology',
        'Step-by-Step Implementation',
        'Best Practices and Tips',
        'Common Mistakes to Avoid',
        'Advanced Techniques',
        'Troubleshooting and Solutions',
        'Next Steps and Further Learning'
      ];
    }
    
    return [
      'Introduction and Overview',
      'Understanding the Fundamentals',
      'Key Concepts and Principles',
      'Practical Applications',
      'Best Practices and Strategies',
      'Common Challenges and Solutions',
      'Future Trends and Developments',
      'Conclusion and Action Steps'
    ];
  }

  public generateFallbackSectionContent(section: string, title: string): string {
    const cleanSection = section.toLowerCase();
    const cleanTitle = title.toLowerCase();
    
    if (cleanTitle.includes('india') && cleanSection.includes('cultural')) {
      return `India's rich cultural heritage spans thousands of years, offering newcomers a fascinating blend of traditions, festivals, and social customs. Understanding local etiquette, religious practices, and social hierarchies helps in building meaningful relationships. From diverse languages to regional cuisines, embracing cultural differences enhances the experience of living in this vibrant country.\\n\\n`;
    }
    
    if (cleanTitle.includes('ai') && cleanSection.includes('introduction')) {
      return `Artificial Intelligence represents one of the most transformative technologies of our time, revolutionizing industries from healthcare to finance. This comprehensive introduction explores how AI systems learn, adapt, and make decisions, providing the foundation for understanding more advanced concepts throughout this guide.\\n\\n`;
    }
    
    if (cleanSection.includes('introduction') || cleanSection.includes('overview')) {
      return `This ${section.toLowerCase()} provides essential background information and sets the foundation for understanding the key concepts covered in this comprehensive guide. We'll explore the fundamental principles, terminology, and context needed to fully grasp the topics discussed in the following sections.\\n\\n`;
    }
    
    if (cleanSection.includes('best practices') || cleanSection.includes('tips')) {
      return `Based on extensive research and real-world experience, these ${section.toLowerCase()} offer proven strategies for success. These recommendations have been tested and refined to help you avoid common pitfalls while maximizing your results and achieving your goals effectively.\\n\\n`;
    }
    
    if (cleanSection.includes('future') || cleanSection.includes('trends')) {
      return `Looking ahead, ${section.toLowerCase()} indicate significant developments on the horizon. Industry experts and research suggest several key areas of growth and innovation that will shape the landscape in coming years, offering both opportunities and challenges for practitioners.\\n\\n`;
    }
    
    return `This section on ${section.toLowerCase()} provides comprehensive coverage of essential concepts and practical applications. Readers will gain valuable insights into key principles, implementation strategies, and real-world examples that demonstrate best practices in this important area.\\n\\n`;
  }

  async generateTitle(topic: string): Promise<string> {
    const prompt = `Generate a compelling, engaging blog post title about "${topic}". The title should be:
- Clear and informative
- Under 80 characters
- Attention-grabbing
- SEO-friendly

Just return the title, nothing else.`;
    
    try {
      const result = await this.generateText(prompt, { maxTokens: 50, temperature: 0.8 });
      
      // Clean up the result
      const title = result
        .replace(/^Title:\s*/i, '')
        .replace(/["']/g, '')
        .trim();
      
      return title || `The Ultimate Guide to ${topic}`;
    } catch (error) {
      console.error('❌ Error generating title:', error);
      console.warn(`🎭 Using fallback title template for topic: "${topic}"`);
      return `The Ultimate Guide to ${topic}`;
    }
  }

  async generateOutline(title: string): Promise<string[]> {
    const prompt = `Create a detailed blog post outline for: "${title}"

Generate 6-8 main sections for this blog post. Return only the section titles, one per line, without numbers or bullets.

Example format:
Introduction and Overview
Understanding the Basics
Key Concepts
...`;

    try {
      const result = await this.generateText(prompt, { maxTokens: 200, temperature: 0.6 });
      
      // Parse the outline from the generated text
      const lines = result.split('\\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .filter(line => !line.match(/^\\d+\\./) && !line.match(/^[-•*]/)) // Remove numbered/bulleted lines
        .slice(0, 8); // Limit to 8 sections
      
      if (lines.length >= 4) {
        return lines;
      } else {
        console.warn(`⚠️  Generated outline too short (${lines.length} lines), using fallback`);
        return this.generateFallbackOutline(title);
      }
    } catch (error) {
      console.error('❌ Error generating outline:', error);
      console.warn(`🎭 Using fallback outline for title: "${title}"`);
      return this.generateFallbackOutline(title);
    }
  }

  async generateDraft(title: string, outline: string[]): Promise<string> {
    let content = `# ${title}\\n\\n`;
    
    try {
      // Generate introduction
      const introPrompt = `Write an engaging 2-3 sentence introduction for a blog post titled "${title}". Make it hook the reader and introduce the main topic. Don't include a heading.`;
      const intro = await this.generateText(introPrompt, { maxTokens: 100, temperature: 0.7 });
      content += `${intro.trim()}\\n\\n`;
      
      // Generate content for each section
      for (let i = 0; i < outline.length; i++) {
        const section = outline[i];
        content += `## ${section}\\n\\n`;
        
        const sectionPrompt = `Write a informative 3-4 sentence paragraph about "${section}" in the context of "${title}". Be practical and helpful. Don't repeat the section title.`;
        
        try {
          const sectionContent = await this.generateText(sectionPrompt, { maxTokens: 120, temperature: 0.7 });
          content += `${sectionContent.trim()}\\n\\n`;
        } catch (error) {
          console.error(`❌ Error generating section "${section}":`, error);
          console.warn(`🎭 Using fallback content for section: "${section}"`);
          content += this.generateFallbackSectionContent(section || 'section', title);
        }
        
        // Add delay to respect rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      return content;
    } catch (error) {
      console.error('❌ Error generating draft:', error);
      console.warn(`🎭 Using complete fallback draft template for title: "${title}"`);
      
      // Fallback to basic template
      outline.forEach((section, index) => {
        content += `## ${section}\\n\\n`;
        content += `This section covers important aspects of ${section.toLowerCase()}. Here you would find detailed information about the topic, including explanations, examples, and practical insights.\\n\\n`;
      });
      
      return content;
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    // For now, return mock embeddings since Google's embedding API 
    // has different pricing structure
    console.warn('⚠️  Using mock embeddings - implement Google embeddings API if needed');
    const mockEmbedding = new Array(384).fill(0).map((_, i) => {
      const hash = this.simpleHash(text + i);
      return (hash % 1000) / 1000 - 0.5;
    });
    return mockEmbedding;
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash);
  }

  chunkText(text: string, maxLength: number = 500): string[] {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks: string[] = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      if (currentChunk.length + trimmedSentence.length <= maxLength) {
        currentChunk += (currentChunk ? '. ' : '') + trimmedSentence;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk + '.');
        }
        currentChunk = trimmedSentence;
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk + '.');
    }

    return chunks.filter(chunk => chunk.length > 10);
  }
}

export const googleAIService = new GoogleAIService();