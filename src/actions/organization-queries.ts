"use server";

import { auth } from "@/lib/auth";
import { authClient } from "@/lib/auth-client";
import { ConnectDatabase } from "@/lib/db";
import { getS3FileUrl, uploadFileToS3 } from "@/lib/s3";
import { Member } from "@/models/Member";
import { Organization } from "@/models/Organization";
import { APIError } from "better-auth";
import { customAlphabet } from "nanoid";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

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
    } catch (err: any) {
       if (err instanceof APIError) {
          return {
            error: err.message,
            success: null,
          };
        }
    
        return {
          error: "Something went wrong. Please try again.",
          success: null,
        };
    }
}

export async function getUserOrganizations(userId: string) {
    try {
        const memberships = await Member.find({ userId })
            .populate("organizationId")
            .lean();

        return memberships.map((m: any) => m.organizationId);
    } catch (err:any) {
        if (err instanceof APIError) {
          return {
            error: err.message,
            success: null,
          };
        }
    
        return {
          error: "Something went wrong. Please try again.",
          success: null,
        };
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
    } catch (err: any) {
         if (err instanceof APIError) {
          return {
            error: err.message,
            success: null,
          };
        }
    
        return {
          error: "Something went wrong. Please try again.",
          success: null,
        };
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
                slug: `${userId}-workspace`,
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
    
        console.log("Organization created successfully:", {
            organizationId: result.id,
            organizationName: result.name,
            organizationSlug: result.slug
        });

        // Revalidate relevant paths
        revalidatePath('/organization');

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

    } catch (err: any) {
        if (err instanceof APIError) {
          return {
            error: err.message,
            success: null,
          };
        }
    
        return {
          error: "Something went wrong. Please try again.",
          success: null,
        };
      }
}

export async function getOrganizationList() {
    try {
        const data = await auth.api.listOrganizations({
            // This endpoint requires session cookies.
            headers: await headers(),
        });
        return data;
    } catch (err: any) {
        if (err instanceof APIError) {
          return {
            error: err.message,
            success: null,
          };
        }
    
        return {
          error: "Something went wrong. Please try again.",
          success: null,
        };
      }
}

export async function getOrganizationById(organizationId: string, organizationSlug?: string, membersLimit: number = 100) {
    try {
        const organization = await auth.api.getFullOrganization({
            query: {
                organizationId: organizationId,
                organizationSlug: organizationSlug,
                membersLimit: membersLimit,
            },
            headers: await headers(),
        });
        return organization;
    } catch (error) {
        console.error("Error fetching organization by ID:", error);
        throw new Error("Failed to fetch organization by ID");
    }
}

export async function getOrganizationBySlug(
  organizationSlug: string,
  membersLimit: number = 100
) {
  try {
    return await auth.api.getFullOrganization({
      query: {
        organizationSlug,
        membersLimit,
      },
      headers: await headers(),
    });
  } catch (err: any) {
    if (err instanceof APIError) {
      return {
        error: err.message,
        success: null,
      };
    }

    return {
      error: "Something went wrong. Please try again.",
      success: null,
    };
  }
}



export async function updateOrganization(
  prevState: any,
  formData: FormData
) {
  try {
    await ConnectDatabase();

    const organizationId = formData.get("organizationId") as string;
    const name = formData.get("name") as string;
    const logoFile = formData.get("logo") as File | null;
    const metadata = formData.get("metadata") as string;
    const slug = formData.get("slug") as string;

    // Check name uniqueness (excluding current org)
    const existingOrg = await Organization.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      _id: { $ne: organizationId }
    });
    if (existingOrg) {
      return {
        success: false,
        error: "An organization with this name already exists"
      };
    }

    // Handle logo upload
    let logoUrl: string | null = org.logo;
    if (logoFile && logoFile.size > 0) {
      if (!logoFile.type.startsWith('image/')) {
        return {
          success: false,
          error: "Logo must be an image file"
        };
      }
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
      } catch (error) {
        console.error("Logo upload error:", error);
        return {
          success: false,
          error: "Failed to upload logo"
        };
      }
    }

    // Update via auth API
    const headersList = await headers();
    const result = await auth.api.updateOrganization({
      body: {
        data: {
          name: name.trim(),
          slug: org.slug, // or generate new if needed
          logo: logoUrl || undefined,
          metadata: {
            description: metadata.trim()
          }
        },
        organizationId
      },
      headers: headersList
    });

    if (!result) {
      return {
        success: false,
        error: "Failed to update organization"
      };
    }

    revalidatePath('/organization');
    revalidatePath('/organization/[slug]');

    return {
      success: true,
      message: "Organization updated successfully!",
      organization: result
    };

  } catch (err: any) {
    if (err instanceof APIError) {
      return {
        error: err.message,
        success: null,
      };
    }

    return {
      error: "Something went wrong. Please try again.",
      success: null,
    };
  }
}