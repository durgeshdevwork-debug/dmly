"use client";

import { upsertOnboardingResponse } from "@/actions/onboarding-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useActionState, useRef, useState } from "react";

const OnboardingQuestionForm = ({ step, user }) => {
    const formRef = useRef<HTMLFormElement>(null);
    const [selectedValue, setSelectedValue] = useState("");
    const [state, formAction, pending] = useActionState(upsertOnboardingResponse, null);

    const handleSubmit = async (formData: FormData) => {
        // Ensure the response value is set
        if (step.options?.length) {
            formData.set("response", selectedValue);
        }
        await formAction(formData);
    };

    return (
        <form ref={formRef} action={handleSubmit}>
            <input type="hidden" name="userId" value={user.id} />
            <input type="hidden" name="stepId" value={step._id} />
            <input type="hidden" name="type" value="question" />

            <h2 className="text-xl font-semibold mb-4">{step.title}</h2>

            {step.options?.length ? (
                <>
                    <RadioGroup
                        value={selectedValue}
                        onValueChange={setSelectedValue}
                        className="flex flex-col gap-2"
                    >
                        {step.options.map((option) => (
                            <div key={option} className="flex gap-2">
                                <RadioGroupItem value={option} id={option} />
                                <label htmlFor={option}>{option}</label>
                            </div>
                        ))}
                    </RadioGroup>
                    {/* Hidden input to ensure value is submitted */}
                    <input type="hidden" name="response" value={selectedValue} />
                </>
            ) : (
                <Input
                    name="response"
                    placeholder="Your answer here"
                    required
                />
            )}

            <Button className="mt-4" disabled={pending} type="submit">
                {pending ? "Submitting..." : "Submit"}
            </Button>

            {state?.error && (
                <p className="mt-2 text-sm text-red-600">{state.error}</p>
            )}
            {state?.success && (
                <p className="mt-2 text-sm text-green-600">Response saved successfully!</p>
            )}
        </form>
    );
};

export default OnboardingQuestionForm;