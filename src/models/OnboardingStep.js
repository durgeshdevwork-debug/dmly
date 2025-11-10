"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnboardingStep = void 0;
var mongoose_1 = require("mongoose");
var OnboardingStepSchema = new mongoose_1.Schema({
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
exports.OnboardingStep = mongoose_1.default.models.OnboardingStep ||
    mongoose_1.default.model("OnboardingStep", OnboardingStepSchema);
