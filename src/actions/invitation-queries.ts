// app/actions/invitation-queries.ts
"use server";

import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";
import { Invitation } from "@/models/Invitation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function getPendingInvitations(email: string) {
    try {
        const invitations = await Invitation.find({
            email,
            status: "pending",
            expiresAt: { $gt: new Date() },
        })
            .populate("organizationId", "name logo")
            .populate("inviterId", "name email")
            .lean();
        return { data: invitations };
    } catch (err) {
        return { error: err instanceof Error ? err.message : err };
    }
}

export async function getOrganizationInvitations(organizationId: string) {
    try {
        const invitations = await Invitation.find({
            organizationId,
            status: { $in: ["pending", "accepted"] },
        })
            .sort({ createdAt: -1 })
            .lean();
        return { data: invitations };
    } catch (err) {
        return { error: err instanceof Error ? err.message : err };
    }
}

// export async function sendMultipleInvitations(
//     invitations: Array<{
//         email: string;
//         role: string;
//         organizationId?: string;
//         teamId?: string;
//     }>
// ) {
//     const results = [];

//     for (const invite of invitations) {
//         try {
//             const data = await auth.api.createInvitation({
//                 body: {
//                     email: invite.email,
//                     role: invite.role,
//                     organizationId: invite.organizationId,
//                     teamId: invite.teamId,
//                     resend: true,
//                 },
//             });

//             results.push({ success: true, email: invite.email, data });
//         } catch (error) {
//             results.push({ success: false, email: invite.email, error });
//         }
//     }

//     return results;
// }



export async function sendMultipleInvitations(prevState: any, formData: FormData) {
    try {
        await ConnectDatabase();
        const emailsString = formData.get("emails") as string;
        const rawOrganizationId = formData.get("organizationId");
        let organizationId = "";

        if (rawOrganizationId) {
            try {
                const parsed = JSON.parse(rawOrganizationId.toString());
                console.log('console log parsed organizationId : ', parsed)
                if (typeof parsed === "string") {
                    organizationId = parsed;
                } else if (typeof parsed === "object" && parsed._id) {
                    console.log('console log parsed._id organizationId : ', parsed._id)
                    organizationId = parsed._id; // or whichever property holds the actual ID
                }
            } catch {
                console.log('console log rawOrganizationId organizationId : ', rawOrganizationId)
                console.log('console log rawOrganizationId type : ', rawOrganizationId.toString())
                // rawOrganizationId might already be a plain string ID
                organizationId = rawOrganizationId.toString();
            }
        }
        const role = formData.get("role") as string || "member";
        const userId = formData.get("userId") as string;
        const stepId = formData.get("stepId") as string;

        // Parse emails
        const emails = emailsString ? JSON.parse(emailsString) : [];

        // Validation
        if (!emails || emails.length === 0) {
            return {
                success: false,
                error: "Please provide at least one email address"
            };
        }

        if (!organizationId) {
            return {
                success: false,
                error: "Organization ID is required"
            };
        }
        console.log('console log emails : ', emails)
        // Validate email formats
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const invalidEmails = emails.filter((email: string) => !emailRegex.test(email));

        if (invalidEmails.length > 0) {
            return {
                success: false,
                error: `Invalid email format: ${invalidEmails.join(", ")}`
            };
        }

        // Send invitations
        const results = [];
        const errors = [];
        const successes = [];

        const headersList = await headers();
        console.log('console log before for loop emails : ', emails)
        for (const email of emails) {
            try {
                console.log('console log inviting email : ', email)
                console.log('Organization ID:', typeof organizationId === 'string' ? organizationId : JSON.stringify(organizationId));
                console.log('console log role : ', role)

                const data = await auth.api.createInvitation({
                    body: {
                        email: email.trim(),
                        role: 'member',
                        organizationId,
                        resend: true,
                    },
                    headers: headersList
                });
                console.log('console log data : ', data)
                results.push({ success: true, email, data });
                successes.push(email);
            } catch (error) {
                console.error(`Failed to invite ${email}:`, error);
                results.push({ success: false, email, error });

                if (error instanceof Error) {
                    errors.push(`${email}: ${error.message}`);
                } else {
                    errors.push(`${email}: Failed to send invitation`);
                }
            }
        }

        // Save onboarding response if stepId exists
        if (stepId && userId) {
            try {
                const { ConnectDatabase } = await import("@/lib/db");
                const { OnboardingResponse } = await import("@/models/OnboardingResponse");

                await ConnectDatabase();

                await OnboardingResponse.findOneAndUpdate(
                    { userId, stepId },
                    {
                        userId,
                        stepId,
                        type: "action",
                        action: "invite_team",
                        metadata: {
                            organizationId,
                            invitationsSent: successes.length,
                            totalEmails: emails.length,
                            invitedEmails: successes,
                            failedEmails: errors
                        },
                        timestamp: new Date(),
                    },
                    { upsert: true, new: true }
                );
            } catch (err) {
                console.error("Failed to save onboarding response:", err);
            }
        }

        // Revalidate paths
        revalidatePath('/dashboard');
        revalidatePath('/organizations');
        revalidatePath('/onboarding');

        // Return result
        if (errors.length === 0) {
            return {
                success: true,
                message: `Successfully sent ${successes.length} invitation${successes.length > 1 ? 's' : ''}`,
                results,
                invitedEmails: successes
            };
        } else if (successes.length > 0) {
            return {
                success: true,
                warning: true,
                message: `Sent ${successes.length} invitation${successes.length > 1 ? 's' : ''}, ${errors.length} failed`,
                results,
                invitedEmails: successes,
                errors
            };
        } else {
            return {
                success: false,
                error: `Failed to send invitations: ${errors.join(", ")}`,
                results
            };
        }

    } catch (error) {
        console.error("Error sending invitations:", error);

        if (error instanceof Error) {
            return {
                success: false,
                error: error.message
            };
        }

        return {
            success: false,
            error: "Failed to send invitations. Please try again."
        };
    }
}