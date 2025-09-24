import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IEmbedding extends Document {
  postId: Types.ObjectId;
  chunk: string;
  embedding: number[];
  createdAt: Date;
}

const embeddingSchema = new Schema<IEmbedding>({
  postId: {
    type: Schema.Types.ObjectId,
    ref: 'Post',
    required: [true, 'Post ID is required']
  },
  chunk: {
    type: String,
    required: [true, 'Text chunk is required'],
    maxlength: [2000, 'Chunk cannot exceed 2000 characters']
  },
  embedding: {
    type: [Number],
    required: [true, 'Embedding vector is required'],
    validate: {
      validator: function(v: number[]) {
        return v && v.length > 0;
      },
      message: 'Embedding must be a non-empty array of numbers'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient similarity search
embeddingSchema.index({ postId: 1 });
embeddingSchema.index({ createdAt: -1 });

export const Embedding = mongoose.model<IEmbedding>('Embedding', embeddingSchema);