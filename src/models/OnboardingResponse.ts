import mongoose, { Schema, Document } from "mongoose";

export interface IOnboardingResponse extends Document {
    _id: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    stepId: mongoose.Types.ObjectId;
    type: "question" | "action";
    response?: string; // For question steps
    action?: string;   // For action steps
    metadata?: Record<string, any>;
    timestamp: Date;
}

const OnboardingResponseSchema = new Schema<IOnboardingResponse>({
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    stepId: { type: Schema.Types.ObjectId, ref: "OnboardingStep", required: true },
    type: { type: String, enum: ["question", "action"], required: true },
    response: { type: String }, // Optional, only for 'question' type
    action: { type: String },   // Optional, only for 'action' type
    metadata: { type: Schema.Types.Mixed }, // Optional
    timestamp: { type: Date, default: Date.now, required: true }
});


export const OnboardingResponse =
    mongoose.models.OnboardingResponse ||
    mongoose.model<IOnboardingResponse>("OnboardingResponse", OnboardingResponseSchema);