// src/actions/onboarding-queries.ts
"use server";

import { client, ConnectDatabase } from "@/lib/db";
import { OnboardingResponse } from "@/models/OnboardingResponse";
import { OnboardingStep } from "@/models/OnboardingStep";
import { User } from "@/models/User";
import mongoose from "mongoose";

const serializeDocument = (doc: any) => {
  const serialized = { ...doc };
  if (serialized._id) {
    serialized._id = serialized._id.toString();
  }
  return serialized;
};

export async function getOnboardingSteps() {
  try {
    const steps = await OnboardingStep.find({}).sort({ order: 1 }).lean();
    return steps.map(serializeDocument);
  } catch (error) {
    console.error("Error fetching onboarding steps:", error);
    throw new Error("Failed to fetch onboarding steps");
  }
}

export async function getUserOnboardingResponses(userId: string) {
  try {
    const responses = await OnboardingResponse.find({ userId })
      .populate("stepId", "title field order type")
      .lean();
    return responses.map(response => {
      const serialized = serializeDocument(response);
      if (serialized.stepId && typeof serialized.stepId === 'object') {
        serialized.stepId = serializeDocument(serialized.stepId);
      }
      return serialized;
    });
  } catch (error) {
    console.error("Error fetching user onboarding responses:", error);
    throw new Error("Failed to fetch user onboarding responses");
  }
}

export async function upsertOnboardingResponse(prevState: any, formData: FormData) {
  try {
    console.log('action start');
    await ConnectDatabase();

    const userId = formData.get("userId") as string;
    const stepId = formData.get("stepId") as string;
    const type = formData.get("type") as "question" | "action";
    const response = formData.get("response") as string;

    console.log("Upserting onboarding response:", {
      userId,
      stepId,
      type,
      response
    });

    // Validate required fields
    if (!userId || !stepId || !type) {
      return {
        success: false,
        error: "Missing required fields"
      };
    }

    if (type === "question" && !response) {
      return {
        success: false,
        error: "Please provide an answer"
      };
    }

    const updated = await OnboardingResponse.findOneAndUpdate(
      { userId, stepId },
      {
        userId,
        stepId,
        type,
        response,
        timestamp: new Date(),
      },
      { upsert: true, new: true }
    ).lean();

    console.log("Upserted Onboarding Response:", updated);

    return {
      success: true,
      data: serializeDocument(updated)
    };
  } catch (error) {
    console.error("Error saving onboarding response:", error);
    return {
      success: false,
      error: "Failed to save onboarding response"
    };
  }
}

export async function completeOnboarding(userId: string) {
  try {
    return await User.findByIdAndUpdate(userId, { onboardingStatus: "completed" });
  } catch (error) {
    console.error("Error completing onboarding:", error);
    throw new Error("Failed to complete onboarding");
  }
}
