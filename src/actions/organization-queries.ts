"use server";

import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";
import { getS3FileUrl, uploadFileToS3 } from "@/lib/s3";
import { Member } from "@/models/Member";
import { Organization } from "@/models/Organization";
import { customAlphabet } from "nanoid";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
const generateCode = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 6);

export async function getOrganizationWithMembers(orgId: string) {
    try {
        const org = await Organization.findOne({ id: orgId }).lean();
        if (!org) return null;

        const members = await Member.find({ organizationId: orgId })
            .populate("userId", "name email image")
            .lean();

        return {
            ...org,
            members,
        };
    } catch (error) {
        console.error("Error fetching organization with members:", error);
        throw new Error("Failed to fetch organization with members");
    }
}

export async function getUserOrganizations(userId: string) {
    try {
        const memberships = await Member.find({ userId })
            .populate("organizationId")
            .lean();

        return memberships.map((m: any) => m.organizationId);
    } catch (error) {
        console.error("Error fetching user organizations:", error);
        throw new Error("Failed to fetch user organizations");
    }
}

export async function getActiveOrganization(userId: string) {
    const member = await Member.findOne({ userId });
    if (member) {
        const organization = await Organization.findOne({ _id: member.organizationId });
        return organization || { id: null };
    }
    return { id: null };
}

export async function setActiveOrganization(organizationId: string, organizationSlug?: string) {
    try {
        console.log('Setting active organization to ID:', organizationId, 'Slug:', organizationSlug);
        const res = await auth.api.setActiveOrganization({
            body: {
                organizationId: organizationId,
                organizationSlug: organizationSlug
            },
            headers: await headers(),
        });
        console.log("Set active organization response:", res);

        return res;
    } catch (error) {
        console.error("Error setting active organization:", error);
        throw new Error("Failed to set active organization");
    }
}


export async function createOrganization(prevState: any, formData: FormData) {
    try {
        await ConnectDatabase();

        // Extract form data
        const userId = formData.get("userId") as string;
        const name = formData.get("name") as string;
        const logoFile = formData.get("logo") as File | null;
        const metadata = formData.get("metadata") as string;


        // Check if organization name already exists
        const existingOrg = await Organization.findOne({
            name: { $regex: new RegExp(`^${name.trim()}$`, 'i') }
        });

        if (existingOrg) {
            return {
                success: false,
                error: "An organization with this name already exists"
            };
        }

        // Generate unique slug
        const baseSlug = name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)+/g, "");
        const slug = `${baseSlug}-${generateCode()}`;

        // Handle logo upload
        let logoUrl: string | null = null;
        if (logoFile && logoFile.size > 0) {
            // Validate file type
            if (!logoFile.type.startsWith('image/')) {
                return {
                    success: false,
                    error: "Logo must be an image file"
                };
            }

            // Validate file size (5MB max)
            if (logoFile.size > 5 * 1024 * 1024) {
                return {
                    success: false,
                    error: "Logo file size must be less than 5MB"
                };
            }

            try {
                const fileBuffer = Buffer.from(await logoFile.arrayBuffer());
                const key = `organization_logos/${Date.now()}-${logoFile.name}`;
                await uploadFileToS3(fileBuffer, key, logoFile.type);
                logoUrl = getS3FileUrl(key);
            } catch (uploadError) {
                console.error("Logo upload error:", uploadError);
                return {
                    success: false,
                    error: "Failed to upload logo. Please try again."
                };
            }
        }

        // Create organization using auth plugin service
        const result = await auth.api.createOrganization({
            body: {
                name: name.trim(),
                slug,
                userId,
                logo: logoUrl || undefined,
                metadata: {
                    description: metadata.trim(),
                    createdVia: "onboarding"
                },
                keepCurrentActiveOrganization: false
            }
        });
        console.log("Create organization result:", result);
        // Check if organization was created successfully
        if (!result || !result.id) {
            return {
                success: false,
                error: "Failed to create organization. Please try again."
            };
        }
        // Save onboarding response for this action step
        const OnboardingResponse = (await import("@/models/OnboardingResponse")).OnboardingResponse;
        const stepId = formData.get("stepId") as string;

        if (stepId) {
            await OnboardingResponse.findOneAndUpdate(
                { userId, stepId },
                {
                    userId,
                    stepId,
                    type: "action",
                    action: "create_organization",
                    metadata: {
                        organizationId: result.id,
                        organizationName: result.name,
                        organizationSlug: result.slug
                    },
                    timestamp: new Date(),
                },
                { upsert: true, new: true }
            );
        }

        console.log("Organization created successfully:", {
            organizationId: result.id,
            organizationName: result.name,
            organizationSlug: result.slug
        });

        // Revalidate relevant paths
        revalidatePath('/dashboard');
        revalidatePath('/organizations');
        revalidatePath('/onboarding');

        return {
            success: true,
            message: "Organization created successfully!",
            organization: {
                id: result.id,
                name: result.name,
                slug: result.slug,
                logo: logoUrl
            }
        };

    } catch (error) {
        console.error("Error creating organization:", error);
        return {
            success: false,
            error: "Failed to create organization. Please try again."
        };
    }
}