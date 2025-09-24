# AI Blog Backend

A TypeScript Express.js backend for an AI-powered blog application with user authentication, post management, and AI content generation capabilities.

## Features

- **🤖 AI Content Generation**: Google Gemini powered title, outline, and draft generation
- **🔄 Smart Fallback System**: Unified AI service with automatic provider switching
- **🔐 User Authentication**: JWT-based authentication with secure signup/login
- **📝 Post Management**: CRUD operations for blog posts with draft/published status
- **🔍 Semantic Search**: Vector embeddings for intelligent content search
- **📊 MongoDB Integration**: Mongoose ODM with comprehensive data modeling
- **⚡ TypeScript**: Full type safety and excellent developer experience
- **🛠 Hot Reloading**: Development setup with nodemon and comprehensive logging

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT with bcryptjs
- **Development**: Nodemon, ts-node

## Project Structure

```
src/
├── config/          # Database configuration
├── middleware/      # Custom middleware (auth, error handling)
├── models/          # Mongoose models
├── routes/          # API route handlers
├── utils/           # Utility functions
└── index.ts         # Main application file
```

## Setup Instructions

### 1. Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 2. Installation

1. Clone the repository and navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/ai-blog
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRES_IN=7d
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   
   # Get your free API key from https://huggingface.co/settings/tokens
   HF_API_KEY=your-hugging-face-api-key-here
   HF_TEXT_MODEL=microsoft/DialoGPT-medium
   HF_EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
   ```

### 3. Running the Application

#### Development Mode
```bash
npm run dev
```

#### Production Build
```bash
npm run build
npm start
```

#### Available Scripts
- `npm run dev` - Start development server with hot reloading
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run clean` - Clean build directory

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login

### Posts
- `GET /api/posts` - Get published posts (public)
- `GET /api/posts/:slug` - Get single post by slug (public)
- `POST /api/posts` - Create new post (auth required)
- `PUT /api/posts/:id` - Update post (auth required)
- `POST /api/posts/:id/publish` - Publish post (auth required)
- `DELETE /api/posts/:id` - Delete post (auth required)

### AI Generation
- `POST /api/ai/generate` - General AI content generation (auth required)
- `POST /api/ai/generate/title` - Generate title suggestions (auth required)
- `POST /api/ai/generate/outline` - Generate content outline (auth required)
- `POST /api/ai/generate/draft` - Generate full draft (auth required)
- `POST /api/ai/search` - Semantic search using embeddings (auth required)

### Health Check
- `GET /health` - API health check

## Database Models

### User
```typescript
{
  name: string,
  email: string,
  passwordHash: string,
  role: "author" | "admin",
  createdAt: Date
}
```

### Post
```typescript
{
  authorId: ObjectId,
  title: string,
  slug: string,
  content: string,
  status: "draft" | "published",
  publishedAt?: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Embedding
```typescript
{
  postId: ObjectId,
  chunk: string,
  embedding: number[],
  createdAt: Date
}
```

## Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Error Handling

The API includes comprehensive error handling with appropriate HTTP status codes and error messages.

## Development Notes

## AI Integration

This backend uses **Hugging Face's free inference API** for AI content generation and embeddings. 

### Setup Instructions:

1. **Get a free Hugging Face API key**:
   - Go to [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
   - Create a new token (read permissions are sufficient)
   - Add it to your `.env` file as `HF_API_KEY`

2. **Models used**:
   - **Text Generation**: `microsoft/DialoGPT-medium` (free)
   - **Embeddings**: `sentence-transformers/all-MiniLM-L6-v2` (free)

3. **Features**:
   - **AI-powered content generation**: Titles, outlines, and full drafts
   - **Semantic search**: Vector embeddings for intelligent content discovery
   - **Automatic embedding generation**: When posts are published
   - **Rate limiting**: Built-in delays to respect free tier limits

### Alternative AI Services:
You can easily switch to other AI providers by modifying the service files:
- OpenAI GPT models
- Anthropic Claude
- Cohere models
- Local sentence-transformers

### Development Notes

The current implementation includes real AI services. To integrate with different AI APIs:

1. Create new service files in `src/services/`
2. Update the AI routes in `src/routes/ai.ts`
3. Add API keys to your `.env` file
4. Update the service instantiation

1. Create new models in `src/models/`
2. Add route handlers in `src/routes/`
3. Include middleware as needed in `src/middleware/`
4. Update the main app in `src/index.ts`

## Deployment

1. Build the application: `npm run build`
2. Set environment variables on your hosting platform
3. Start the server: `npm start`

## License

ISC