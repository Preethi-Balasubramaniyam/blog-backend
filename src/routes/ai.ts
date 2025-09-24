import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { aiService } from '../services/ai-service';
import { embeddingService } from '../services/embedding';

const router = Router();

// POST /api/ai/generate - Universal AI generation endpoint
router.post('/generate', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { type, prompt, data } = req.body;

    if (!type || !prompt) {
      res.status(400).json({
        success: false,
        error: 'Type and prompt are required'
      });
      return;
    }

    let result: any;

    switch (type) {
      case 'title':
        result = await aiService.generateTitle(prompt);
        break;

      case 'outline':
        result = await aiService.generateOutline(prompt);
        break;

      case 'draft':
        const title = data?.title || prompt;
        const outline = data?.outline || await aiService.generateOutline(title);
        result = await aiService.generateDraft(title, outline);
        break;

      default:
        res.status(400).json({
          success: false,
          error: 'Invalid generation type. Supported types: title, outline, draft'
        });
        return;
    }

    res.json({
      success: true,
      data: {
        type,
        prompt,
        result
      }
    });

  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate content'
    });
  }
});

// POST /api/ai/generate/title - Generate title suggestions
router.post('/generate/title', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { topic } = req.body;

    if (!topic) {
      res.status(400).json({
        success: false,
        error: 'Topic is required'
      });
      return;
    }

    console.log(`🎯 Generating titles for topic: "${topic}"`);

    // Generate multiple title suggestions using unified AI service
    let titles: string[] = [];
    
    try {
      // Generate multiple titles with different approaches
      const titlePromises = [
        aiService.generateTitle(topic),
        aiService.generateTitle(`${topic} guide`),
        aiService.generateTitle(`${topic} tips`),
        aiService.generateTitle(`${topic} explained`),
        aiService.generateTitle(`${topic} overview`)
      ];
      
      const generatedTitles = await Promise.all(titlePromises);
      titles = generatedTitles.filter((title: string) => title && title.trim().length > 0);
      
      // If we don't get enough unique titles, use fallbacks
      const uniqueTitles = new Set(titles);
      if (titles.length < 3 || uniqueTitles.size < 3) {
        console.log('⚠️  Adding fallback titles for variety');
        const fallbackTitles = aiService.generateFallbackTitles(topic);
        titles = Array.from(new Set([...titles, ...fallbackTitles])).slice(0, 5);
      }
      
    } catch (error) {
      console.error('❌ AI title generation failed:', error);
      titles = aiService.generateFallbackTitles(topic);
    }

    res.json({
      success: true,
      data: {
        topic,
        suggestions: titles
      }
    });

  } catch (error) {
    console.error('Title generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate title suggestions'
    });
  }
});

// POST /api/ai/generate/outline - Generate outline
router.post('/generate/outline', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title } = req.body;

    if (!title) {
      res.status(400).json({
        success: false,
        error: 'Title is required'
      });
      return;
    }

    const outline = await aiService.generateOutline(title);

    res.json({
      success: true,
      data: {
        title,
        outline
      }
    });

  } catch (error) {
    console.error('Outline generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate outline'
    });
  }
});

// POST /api/ai/generate/draft - Generate draft
router.post('/generate/draft', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, outline } = req.body;

    if (!title) {
      res.status(400).json({
        success: false,
        error: 'Title is required'
      });
      return;
    }

    const finalOutline = outline || await aiService.generateOutline(title);
    const draft = await aiService.generateDraft(title, finalOutline);

    res.json({
      success: true,
      data: {
        title,
        outline: finalOutline,
        draft
      }
    });

  } catch (error) {
    console.error('Draft generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate draft'
    });
  }
});

// POST /api/ai/search - Semantic search
router.post('/search', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { query, limit = 10 } = req.body;

    if (!query) {
      res.status(400).json({
        success: false,
        error: 'Query is required'
      });
      return;
    }

    const results = await embeddingService.searchSimilarContent(query, limit);

    res.json({
      success: true,
      data: {
        query,
        results: results.map((result: any) => ({
          postId: result.postId,
          title: result.title,
          excerpt: result.text.substring(0, 200) + '...',
          similarity: result.similarity
        }))
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to perform search'
    });
  }
});

export default router;