import { Router, Response } from 'express';
import { Post } from '../models';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { embeddingService } from '../services/embedding';

const router = Router();

// GET /api/posts - List published posts
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build query
    let query: any = { status: 'published' };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const posts = await Post.find(query)
      .populate('authorId', 'name email')
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Post.countDocuments(query);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching posts'
    });
  }
});

// GET /api/posts/all - List all posts (including drafts) for authenticated users
router.get('/all', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    // Build query - include all posts for authenticated users
    let query: any = {};
    
    // Filter by status if provided
    if (status && (status === 'draft' || status === 'published')) {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const posts = await Post.find(query)
      .populate('authorId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Post.countDocuments(query);

    res.json({
      success: true,
      data: {
        posts,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('Get all posts error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching posts'
    });
  }
});

// GET /api/posts/:slug - Get single post by slug
router.get('/:slug', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { slug } = req.params;

    const post = await Post.findOne({ slug, status: 'published' })
      .populate('authorId', 'name email');

    if (!post) {
      res.status(404).json({
        success: false,
        error: 'Post not found'
      });
      return;
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching post'
    });
  }
});

// POST /api/posts - Create new post (requires auth)
router.post('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, content, slug } = req.body;

    if (!title || !content) {
      res.status(400).json({
        success: false,
        error: 'Title and content are required'
      });
      return;
    }

    // Check if slug already exists
    if (slug) {
      const existingPost = await Post.findOne({ slug });
      if (existingPost) {
        res.status(400).json({
          success: false,
          error: 'A post with this slug already exists'
        });
        return;
      }
    }

    const post = new Post({
      authorId: req.user!.id,
      title,
      content,
      slug
    });

    await post.save();

    res.status(201).json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating post'
    });
  }
});

// PUT /api/posts/:id - Update post (requires auth)
router.put('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, content, slug } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      res.status(404).json({
        success: false,
        error: 'Post not found'
      });
      return;
    }

    // Check if user owns the post or is admin
    if (post.authorId.toString() !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Not authorized to update this post'
      });
      return;
    }

    // Check if slug already exists (if changing slug)
    if (slug && slug !== post.slug) {
      const existingPost = await Post.findOne({ slug });
      if (existingPost) {
        res.status(400).json({
          success: false,
          error: 'A post with this slug already exists'
        });
        return;
      }
    }

    // Update fields
    if (title) post.title = title;
    if (content) post.content = content;
    if (slug) post.slug = slug;

    await post.save();

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating post'
    });
  }
});

// POST /api/posts/:id/publish - Publish post (requires auth)
router.post('/:id/publish', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      res.status(404).json({
        success: false,
        error: 'Post not found'
      });
      return;
    }

    // Check if user owns the post or is admin
    if (post.authorId.toString() !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Not authorized to publish this post'
      });
      return;
    }

    if (post.status === 'published') {
      res.status(400).json({
        success: false,
        error: 'Post is already published'
      });
      return;
    }

    post.status = 'published';
    await post.save();

    // Generate embeddings for semantic search
    try {
      console.log(`Generating embeddings for post: ${post.title}`);
      await embeddingService.generateAndStoreEmbeddings(post.id, post.content);
      console.log(`Embeddings generated successfully for post: ${post.title}`);
    } catch (embeddingError) {
      console.error('Error generating embeddings:', embeddingError);
      // Don't fail the publish operation if embedding generation fails
    }

    res.json({
      success: true,
      data: { post }
    });
  } catch (error) {
    console.error('Publish post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while publishing post'
    });
  }
});

// DELETE /api/posts/:id - Delete post (requires auth)
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      res.status(404).json({
        success: false,
        error: 'Post not found'
      });
      return;
    }

    // Check if user owns the post or is admin
    if (post.authorId.toString() !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({
        success: false,
        error: 'Not authorized to delete this post'
      });
      return;
    }

    await Post.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting post'
    });
  }
});

export default router;