import { HfInference } from '@huggingface/inference';

interface HuggingFaceConfig {
  apiKey: string;
  models: {
    textGeneration: string;
    embedding: string;
  };
}

export class HuggingFaceService {
  private hf: HfInference | null = null;
  private config: HuggingFaceConfig | null = null;
  private initialized = false;

  private initialize(): void {
    if (this.initialized) return;

    const apiKey = process.env.HF_API_KEY;
    if (!apiKey || apiKey === 'your-hugging-face-api-key-here') {
      console.warn('⚠️  HF_API_KEY not configured. AI features will use fallback responses.');
      this.initialized = true;
      return;
    }

    this.config = {
      apiKey,
      models: {
        textGeneration: process.env.HF_TEXT_MODEL || 'microsoft/DialoGPT-small',
        embedding: process.env.HF_EMBEDDING_MODEL || 'sentence-transformers/all-MiniLM-L6-v2'
      }
    };

    this.hf = new HfInference(apiKey);
    this.initialized = true;
    console.log('✅ Hugging Face AI service initialized successfully');
  }

  private isConfigured(): boolean {
    this.initialize();
    return this.hf !== null && this.config !== null;
  }

  async generateText(prompt: string, options?: {
    maxTokens?: number;
    temperature?: number;
    topP?: number;
  }): Promise<string> {
    if (!this.isConfigured()) {
      return `Generated content for: ${prompt.substring(0, 50)}...`;
    }

    const modelsToTry = [
      this.config!.models.textGeneration,
      'gpt2',
      'distilgpt2',
      'microsoft/DialoGPT-small'
    ];

    for (const model of modelsToTry) {
      try {
        console.log(`Trying model: ${model}`);
        const result = await this.hf!.textGeneration({
          model: model,
          inputs: prompt,
          parameters: {
            max_new_tokens: options?.maxTokens || 50,
            temperature: options?.temperature || 0.7,
            top_p: options?.topP || 0.9,
            return_full_text: false,
            do_sample: true
          }
        });

        let generatedText = result.generated_text || '';
        generatedText = generatedText
          .trim()
          .replace(/\\n\\s*\\n/g, '\\n')
          .replace(/^\\s*[\\n\\r]/, '')
          .substring(0, 300);

        if (generatedText) {
          console.log(`✅ Successfully generated text with model: ${model}`);
          return generatedText;
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        console.error(`❌ Model ${model} failed:`, errorMessage);
        continue;
      }
    }

    console.log('⚠️  All models failed, using fallback response');
    return this.generateFallbackContent(prompt);
  }

  private generateFallbackContent(prompt: string): string {
    const topic = prompt.toLowerCase();
    
    let extractedTopic = '';
    if (topic.includes('write') && topic.includes('about')) {
      const match = prompt.match(/about[:\\s]+"?([^".\\n]+)"?/i);
      extractedTopic = match?.[1]?.trim() || '';
    }
    
    if (topic.includes('title')) {
      return 'The Complete Guide to Modern Development';
    } 
    else if (topic.includes('outline')) {
      return 'This is a comprehensive outline covering the key aspects of the topic.';
    }
    else if (topic.includes('introduction') || topic.includes('intro')) {
      const subject = extractedTopic || 'this topic';
      return `Welcome to our comprehensive guide on ${subject}. In this article, we'll explore the essential aspects, practical applications, and key insights that will help you understand and master this subject. Whether you're a beginner or looking to deepen your knowledge, this guide provides valuable information and actionable advice.`;
    }
    else if (topic.includes('detailed paragraph') || topic.includes('section')) {
      const subject = extractedTopic || 'this topic';
      return `This section provides in-depth coverage of ${subject}, offering practical insights and real-world applications. Understanding these concepts is crucial for anyone looking to excel in this area. Key considerations include best practices, common challenges, and proven strategies that have been tested and refined over time.`;
    }
    else {
      const subject = extractedTopic || prompt.substring(0, 100);
      return `This is comprehensive content about ${subject}. This section contains detailed information, practical examples, and valuable insights that provide readers with a thorough understanding of the topic and its applications.`;
    }
  }

  public generateFallbackTitles(topic: string): string[] {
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
    const prompt = `Write a compelling blog post title about "${topic}". The title should be engaging, clear, and under 100 characters:\\n\\nTitle:`;
    
    try {
      const result = await this.generateText(prompt, { maxTokens: 30, temperature: 0.8 });
      const title = result
        .replace(/^Title:\\s*/i, '')
        .replace(/\\n.*$/s, '')
        .trim()
        .replace(/^["']|["']$/g, '');
      
      return title || `The Ultimate Guide to ${topic}`;
    } catch (error) {
      console.error('Error generating title:', error);
      return `The Ultimate Guide to ${topic}`;
    }
  }

  async generateOutline(title: string): Promise<string[]> {
    const prompt = `Create a detailed blog post outline for: "${title}"

Please provide 6-8 main sections as a numbered list:

1.`;

    try {
      const result = await this.generateText(prompt, { maxTokens: 200, temperature: 0.6 });
      const lines = result.split('\\n').filter(line => line.trim());
      const outline: string[] = [];
      
      for (const line of lines) {
        const match = line.match(/^\\d+\\.\\s*(.+)$/);
        if (match && match[1]) {
          outline.push(match[1].trim());
        }
      }
      
      if (outline.length === 0) {
        return this.generateFallbackOutline(title);
      }
      
      return outline;
    } catch (error) {
      console.error('Error generating outline:', error);
      return this.generateFallbackOutline(title);
    }
  }

  async generateDraft(title: string, outline: string[]): Promise<string> {
    let content = `# ${title}\\n\\n`;
    
    try {
      const introPrompt = `Write an engaging introduction for a blog post titled "${title}". The introduction should hook the reader and set up the main topics:\\n\\n`;
      const intro = await this.generateText(introPrompt, { maxTokens: 100, temperature: 0.7 });
      content += `${intro.trim()}\\n\\n`;
      
      for (let i = 0; i < outline.length; i++) {
        const section = outline[i];
        content += `## ${i + 1}. ${section}\\n\\n`;
        
        const sectionPrompt = `Write a detailed paragraph about "${section}" in the context of "${title}". Be informative and engaging:\\n\\n`;
        
        try {
          const sectionContent = await this.generateText(sectionPrompt, { maxTokens: 120, temperature: 0.7 });
          content += `${sectionContent.trim()}\\n\\n`;
        } catch (error) {
          console.error(`Error generating section "${section}":`, error);
          content += this.generateFallbackSectionContent(section || 'section', title);
        }
        
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      return content;
    } catch (error) {
      console.error('Error generating draft:', error);
      
      outline.forEach((section, index) => {
        content += `## ${index + 1}. ${section}\\n\\n`;
        content += `This section covers important aspects of ${section.toLowerCase()}. Here you would find detailed information about the topic, including explanations, examples, and practical insights.\\n\\n`;
      });
      
      return content;
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.isConfigured()) {
      console.warn('⚠️  Generating mock embedding - HF_API_KEY not configured');
      const mockEmbedding = new Array(384).fill(0).map((_, i) => {
        const hash = this.simpleHash(text + i);
        return (hash % 1000) / 1000 - 0.5;
      });
      return mockEmbedding;
    }

    try {
      const result = await this.hf!.featureExtraction({
        model: this.config!.models.embedding,
        inputs: text
      });

      if (Array.isArray(result) && typeof result[0] === 'number') {
        return result as number[];
      }
      
      if (Array.isArray(result) && Array.isArray(result[0])) {
        return (result as number[][]).flat();
      }

      throw new Error('Unexpected embedding format');
    } catch (error) {
      console.error('Hugging Face embedding generation error:', error);
      const mockEmbedding = new Array(384).fill(0).map((_, i) => {
        const hash = this.simpleHash(text + i);
        return (hash % 1000) / 1000 - 0.5;
      });
      return mockEmbedding;
    }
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

export const huggingFaceService = new HuggingFaceService();