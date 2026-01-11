import mongoose, { Schema, Document } from "mongoose";

export interface ISubscription extends Document {
    _id: mongoose.Types.ObjectId;
    plan: string;
    referenceId: string;
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
    status: string;
    periodStart?: Date;
    periodEnd?: Date;
    cancelAtPeriodEnd?: boolean;
    cancelAt?: Date;
    canceledAt?: Date;
    endedAt?: Date;
    seats?: number;
    trialStart?: Date;
    trialEnd?: Date;
}

const SubscriptionSchema = new Schema<ISubscription>({
    plan: { type: String, required: true },
    referenceId: { type: String, required: true },
    stripeCustomerId: { type: String },
    stripeSubscriptionId: { type: String },
    status: { type: String, required: true },
    periodStart: { type: Date },
    periodEnd: { type: Date },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    cancelAt: { type: Date },
    canceledAt: { type: Date },
    endedAt: { type: Date },
    seats: { type: Number, default: 1 },
    trialStart: { type: Date },
    trialEnd: { type: Date },
});

export const Subscription = mongoose.models.Subscription || mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
