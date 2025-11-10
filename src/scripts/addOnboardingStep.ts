import { IOnboardingStep, OnboardingStep } from "../models/OnboardingStep";
import mongoose from "mongoose";

async function main() {
    // Replace this URI with your MongoDB connection string
    const mongoURI = process.env.MONGODB_URI || "mongodb://localhost:27017/dmly";
    await mongoose.connect(mongoURI);

    // Example onboarding steps to add
    const steps: Partial<IOnboardingStep>[] = [
        {
            order: 1,
            type: "question",
            title: "How did you hear about us?",
            field: "heard_about_us",
            options: ["Google", "Referral", "Social Media", "Other"],
            required: true,
        },
        {
            order: 1,
            type: "question",
            title: "What is your Role? profession",
            field: "user_role",
            options: ["content writer", "actor", "influencer", "tech influencer"],
            required: true,
        },
        {
            order: 2,
            type: "question",
            title: "What is your primary goal?",
            field: "primary_goal",
            options: ["Automate sales", "Customer support", "Broadcast news", "Personal use"],
            required: true,
        },
        {
            order: 3,
            type: "action",
            title: "Create your organization",
            action: "create_organization",
            required: true,
        },
        {
            order: 4,
            type: "action",
            title: "Invite your team",
            action: "invite_team",
            required: false,
        }

    ];

    try {
        for (const step of steps) {
            const onboardingStep = new OnboardingStep(step);
            await onboardingStep.save();
            console.log(`Added onboarding step: ${onboardingStep.title}`);
        }
        console.log("All onboarding steps added successfully!");
    } catch (err) {
        console.error("Error adding onboarding step:", err);
    } finally {
        await mongoose.disconnect();
    }
}

main();
