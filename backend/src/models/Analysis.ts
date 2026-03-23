import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalysis extends Document {
  userId: string;
  image: string; // Base64 or URL
  faceShape: string;
  skinIssues: string[];
  hairCondition: string;
  suggestions: {
    hairstyles: string[];
    haircare_routine: string[];
    skincare_routine: string[];
    specific_solutions: string[];
    product_recommendations: string[];
    daily_routine: {
      morning: string[];
      night: string[];
    };
  };
  createdAt: Date;
}

const AnalysisSchema: Schema = new Schema({
  userId: { type: String, default: 'anonymous' },
  image: { type: String, required: true },
  faceShape: { type: String, required: true },
  skinIssues: [{ type: String }],
  hairCondition: { type: String, required: true },
  suggestions: {
    hairstyles: [{ type: String }],
    haircare_routine: [{ type: String }],
    skincare_routine: [{ type: String }],
    specific_solutions: [{ type: String }],
    product_recommendations: [{ type: String }],
    daily_routine: {
      morning: [{ type: String }],
      night: [{ type: String }],
    },
  },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Analysis || mongoose.model<IAnalysis>('Analysis', AnalysisSchema);
