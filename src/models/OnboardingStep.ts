import mongoose, { Schema, Document } from "mongoose";

export interface IOnboardingStep extends Document {
    _id: mongoose.Types.ObjectId;
    order: number;
    type: "question" | "action";
    title: string;
    description?: string;
    field?: string;
    options?: string[];
    action?: string;
    required: boolean;
    createdAt: Date;
}

const OnboardingStepSchema = new Schema<IOnboardingStep>({
    order: { type: Number, required: true },
    type: { type: String, enum: ["question", "action"], required: true },
    title: { type: String, required: true },
    description: { type: String },
    field: { type: String },
    options: { type: [String] },
    action: { type: String },
    required: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

// Use mongoose.models to prevent model recompilation in Next.js
export const OnboardingStep =
    mongoose.models.OnboardingStep ||
    mongoose.model<IOnboardingStep>("OnboardingStep", OnboardingStepSchema);