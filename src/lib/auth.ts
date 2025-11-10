import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins"
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { ConnectDatabase, getDb } from "@/lib/db";
import { sendResetPasswordEmail } from "@/email-template/ResetPasswordEmailTemplate";
import { sendVerificationEmail } from "@/email-template/VerificationEmailTemplate";
import { sendOrganizationInvitation } from "@/email-template/InvitationEmailTemplate";
import { stripe } from "@better-auth/stripe"
import Stripe from "stripe"
import { getActiveOrganization, setActiveOrganization } from "@/actions/organization-queries";

const stripeClient = new Stripe(process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY!, {
    apiVersion: "2025-09-30.clover",
})

await ConnectDatabase();

export const auth = betterAuth({
    database: mongodbAdapter(getDb()),
    socialProviders: {
        google: {
            prompt: "select_account",
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        maxPasswordLength: 128,
        sendResetPassword: async ({ user, url, token }, request) => {
            await sendResetPasswordEmail({
                email: user.email,
                url: url,
                userName: user.name
            });
        },
    },
    emailVerification: {
        sendOnSignUp: true,
        sendVerificationEmail: async ({ user, url, token }, request) => {
            await sendVerificationEmail({
                email: user.email,
                url: url,
                userName: user.name
            });
        }
    },
    plugins: [
        nextCookies(),
        organization({
            allowUserToCreateOrganization: true,
            organizationLimit: Number(process.env.NEXT_PUBLIC_ORGANIZATION_LIMIT) || 3,
            creatorRole: "owner",
            membershipLimit: Number(process.env.NEXT_PUBLIC_ORGANIZATION_MEMBERSHIP_LIMIT) || 5,
            invitationExpiresIn: 60 * 60 * 48,

            // async sendInvitationEmail(data) {
            //     console.log('Sending invitation email to:', data);
            //     const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL!}/accept-invitation/${data.id}`;
            //     sendOrganizationInvitation({
            //         email: data.email,
            //         invitedByUsername: data.inviter.name,
            //         invitedByEmail: data.inviter.email,
            //         teamName: data.organization.name,
            //         inviteLink,
            //     });
            // },

            teams: {
                enabled: true,
            },

            // Organization Hooks
            organizationHooks: {
                // Organization Creation Hooks
                beforeCreateOrganization: async ({ organization, user }) => {
                    console.log(`User ${user.email} is creating organization: ${organization.name}`);

                    // You can modify the organization data before creation
                    return {
                        data: {
                            ...organization,
                            // Example: Add custom metadata
                            metadata: {
                                ...organization.metadata,
                                createdBy: user.email,
                                createdAt: new Date().toISOString(),
                            },
                        },
                    };
                },

                afterCreateOrganization: async ({ organization, member, user }) => {
                    console.log(`Organization ${organization.name} created successfully`);
                    console.log(`Creator ${user.email} added as ${member.role}`);
                    console.log("Organization Details:", organization);

                    const res = await setActiveOrganization(organization.id, organization.slug);
                    console.log("Set active organization result:", res);
                    // Example: Setup default resources, send notifications, etc.
                    // await setupDefaultResources(organization.id);
                    // await notifyAdmins(organization);
                },

                // Organization Update Hooks
                beforeUpdateOrganization: async ({ organization, user, member }) => {
                    console.log(`User ${user.email} is updating organization: ${organization.name}`);

                    // Apply business rules or transformations
                    return {
                        data: {
                            ...organization,
                            // Example: Normalize name
                            name: organization.name?.trim(),
                        },
                    };
                },

                afterUpdateOrganization: async ({ organization, user, member }) => {
                    console.log(`Organization ${organization.name} updated successfully`);

                    // Example: Sync changes to external systems
                    // await syncOrganizationToExternalSystems(organization);
                },

                // Organization Deletion Hooks

                beforeDeleteOrganization: async ({ organization, user, member }) => {
                    console.log(`User ${user.email} is deleting organization: ${organization.name}`);

                    // Example: Backup data before deletion
                    // await backupOrganizationData(organization.id);
                },

                afterDeleteOrganization: async ({ organization, user, member }) => {
                    console.log(`Organization ${organization.name} deleted successfully`);

                    // Example: Cleanup external resources
                    // await cleanupExternalResources(organization.id);
                },

                // Member Hooks
                beforeAddMember: async ({ member, user, organization }) => {
                    console.log(`Adding ${user.email} to ${organization.name} as ${member.role}`);

                    // Example: Custom validation
                    // const violations = await checkUserViolations(user.id);
                    // if (violations.length > 0) {
                    //     throw new Error("User has pending violations");
                    // }

                    return {
                        data: {
                            ...member,
                            // You can modify the member data if needed
                        },
                    };
                },

                afterAddMember: async ({ member, user, organization }) => {
                    console.log(`${user.email} successfully added to ${organization.name}`);

                    // Example: Send welcome email, setup default permissions
                    // await sendWelcomeEmail(user.email, organization.name);
                    // await setupMemberDefaults(user.id, organization.id);
                },

                beforeRemoveMember: async ({ member, user, organization }) => {
                    console.log(`Removing ${user.email} from ${organization.name}`);

                    // Example: Backup user's data
                    // await backupMemberData(user.id, organization.id);
                },

                afterRemoveMember: async ({ member, user, organization }) => {
                    console.log(`${user.email} removed from ${organization.name}`);

                    // Example: Revoke access, cleanup resources
                    // await revokeAllAccess(user.id, organization.id);
                    // await logMemberRemoval(user.id, organization.id);
                },

                beforeUpdateMemberRole: async ({ member, newRole, user, organization }) => {
                    console.log(`Updating ${user.email} role from ${member.role} to ${newRole}`);

                    // Example: Validate role change
                    // if (newRole === "owner" && !canUpgradeToOwner(user)) {
                    //     throw new Error("Cannot upgrade to owner role");
                    // }

                    return {
                        data: {
                            role: newRole,
                        },
                    };
                },

                afterUpdateMemberRole: async ({ member, previousRole, user, organization }) => {
                    console.log(`${user.email} role updated from ${previousRole} to ${member.role}`);

                    // Example: Update permissions, log changes
                    // await updateMemberPermissions(user.id, member.role);
                    // await logRoleChange(user.id, previousRole, member.role);
                },

                // Invitation Hooks
                beforeCreateInvitation: async ({ invitation, inviter, organization }) => {
                    // console.log('invitatation :', invitation);
                    // console.log('inviter :', inviter);
                    // console.log('organization :', organization);
                    // console.log(`${inviter.email} is inviting ${invitation.email} to ${organization.name}`);


                    // return {
                    //     data: {
                    //         ...invitation,
                    //         expiresAt: customExpiration,
                    //     },
                    // };
                },

                afterCreateInvitation: async ({ invitation, inviter, organization }) => {
                    console.log(`Invitation sent to ${invitation.email} for ${organization.name}`);
                    // Example: Custom expiration logic
                    const customExpiration = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days
                    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL!}/accept-invitation/${invitation.id}`;

                    await sendOrganizationInvitation({
                        email: invitation.email,
                        inviterName: inviter.name,
                        inviterEmail: inviter.email,
                        organizationName: organization.name,
                        inviteLink,
                    });

                    console.log(`Invitation email successfully sent to ${invitation.email}`);
                    return {
                        data: {
                            ...invitation,
                            expiresAt: customExpiration,
                        },
                    };
                },

                beforeAcceptInvitation: async ({ invitation, user, organization }) => {
                    console.log(`${user.email} is accepting invitation to ${organization.name}`);

                    // Example: Additional validation
                    // await validateUserEligibility(user, organization);
                },

                afterAcceptInvitation: async ({ invitation, member, user, organization }) => {
                    console.log(`${user.email} accepted invitation to ${organization.name}`);

                    // Example: Setup new member account
                    // await setupNewMemberResources(user, organization);
                    // await notifyTeam(organization.id, user.email);
                },

                beforeRejectInvitation: async ({ invitation, user, organization }) => {
                    console.log(`${user.email} is rejecting invitation to ${organization.name}`);

                    // Example: Log rejection reason
                    // await logRejection(invitation.id, user.id);
                },

                afterRejectInvitation: async ({ invitation, user, organization }) => {
                    console.log(`${user.email} rejected invitation to ${organization.name}`);

                    // Example: Notify inviter
                    // await notifyInviterOfRejection(invitation.inviterId, user.email);
                },

                beforeCancelInvitation: async ({ invitation, cancelledBy, organization }) => {
                    console.log(`${cancelledBy.user.email} is cancelling invitation to ${invitation.email}`);

                    // Example: Verify cancellation permissions
                    // await verifyCancellationPermissions(cancelledBy, invitation);
                },

                afterCancelInvitation: async ({ invitation, cancelledBy, organization }) => {
                    console.log(`Invitation to ${invitation.email} cancelled by ${cancelledBy.user.email}`);

                    // Example: Log cancellation
                    // await logInvitationCancellation(invitation.id, cancelledBy.id);
                },

                // Team Hooks (when teams are enabled)
                beforeCreateTeam: async ({ team, user, organization }) => {
                    console.log(`${user.email} is creating team ${team.name} in ${organization.name}`);

                    // Example: Apply naming conventions
                    return {
                        data: {
                            ...team,
                            name: team.name.trim().toLowerCase().replace(/\s+/g, "-"),
                        },
                    };
                },

                afterCreateTeam: async ({ team, user, organization }) => {
                    console.log(`Team ${team.name} created in ${organization.name}`);

                    // Example: Create default team resources
                    // await createDefaultTeamResources(team.id);
                },

                beforeUpdateTeam: async ({ team, updates, user, organization }) => {
                    console.log(`Updating team ${team.name}`);

                    return {
                        data: {
                            ...updates,
                        },
                    };
                },

                afterUpdateTeam: async ({ team, user, organization }) => {
                    console.log(`Team ${team.name} updated successfully`);

                    // Example: Sync changes
                    // await syncTeamChanges(team.id);
                },

                beforeDeleteTeam: async ({ team, user, organization }) => {
                    console.log(`Deleting team ${team.name}`);

                    // Example: Backup team data
                    // await backupTeamData(team.id);
                },

                afterDeleteTeam: async ({ team, user, organization }) => {
                    console.log(`Team ${team.name} deleted successfully`);

                    // Example: Cleanup resources
                    // await cleanupTeamResources(team.id);
                },

                beforeAddTeamMember: async ({ teamMember, team, user, organization }) => {
                    console.log(`Adding ${user.email} to team ${team.name}`);

                    // Example: Validate team capacity
                    // const memberCount = await getTeamMemberCount(team.id);
                    // if (memberCount >= 10) {
                    //     throw new Error("Team is full");
                    // }
                },

                afterAddTeamMember: async ({ teamMember, team, user, organization }) => {
                    console.log(`${user.email} added to team ${team.name}`);

                    // Example: Grant team access
                    // await grantTeamAccess(user.id, team.id);
                },

                beforeRemoveTeamMember: async ({ teamMember, team, user, organization }) => {
                    console.log(`Removing ${user.email} from team ${team.name}`);

                    // Example: Backup user's team data
                    // await backupTeamMemberData(user.id, team.id);
                },

                afterRemoveTeamMember: async ({ teamMember, team, user, organization }) => {
                    console.log(`${user.email} removed from team ${team.name}`);

                    // Example: Revoke team access
                    // await revokeTeamAccess(user.id, team.id);
                },
            },

            schema: {
                user: {
                    modelName: "user"
                },
                organization: {
                    modelName: "organization"
                },
                member: {
                    modelName: "member"
                },
                invitation: {
                    modelName: "invitation"
                }
            }
        }),
        stripe({
            stripeClient,
            stripeWebhookSecret: process.env.NEXT_PUBLIC_STRIPE_WEBHOOK_SECRET!,
            createCustomerOnSignUp: true,
            onCustomerCreate: async ({ customer, stripeCustomer, user }, request) => {
                console.log(`Customer:`, customer);
                console.log(`Stripe Customer ID:`, stripeCustomer);
                console.log(`User:`, user);
            },
            getCustomerCreateParams: async ({ user, session }, request) => {
                console.log("Getting customer create params for user:", user);
                console.log("User metadata:", session);
                if (!user) {
                    return {
                        metadata: {}
                    };
                }

                return {
                    metadata: {
                        referralSource: user.metadata?.referralSource || "direct",
                    }
                };
            },

            subscription: {
                enabled: true,
                requireEmailVerification: false,

                plans: [
                    {
                        name: "free",
                        priceId: process.env.STRIPE_FREE_PRICE_ID!,
                        limits: {
                            projects: 1,
                            organizations: 1,
                            members: 3
                        }
                    },
                    {
                        name: "pro",
                        priceId: process.env.STRIPE_PRO_PRICE_ID!,
                        annualDiscountPriceId: process.env.STRIPE_PRO_ANNUAL_PRICE_ID,
                        limits: {
                            projects: 10,
                            organizations: 5,
                            members: 10
                        },
                        freeTrial: {
                            days: 14,
                            onTrialStart: async (subscription) => {
                                console.log(`Trial started for subscription ${subscription.id}`);
                            },
                            onTrialEnd: async ({ subscription, user }, request) => {
                                console.log(`Trial ended for user ${user.email}`);
                            },
                            onTrialExpired: async (subscription) => {
                                console.log(`Trial expired for subscription ${subscription.id}`);
                            }
                        }
                    },
                    {
                        name: "enterprise",
                        priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID!,
                        limits: {
                            projects: -1,
                            organizations: -1,
                            members: -1
                        }
                    }
                ],

                authorizeReference: async ({ user, session, referenceId, action }) => {
                    if (referenceId !== user.id) {
                        const db = getDb();
                        const member = await db
                            .collection("member")
                            .findOne({
                                userId: user.id,
                                organizationId: referenceId
                            });

                        return member?.role === "owner" || member?.role === "admin";
                    }
                    return true;
                },

                onSubscriptionComplete: async ({ event, subscription, stripeSubscription, plan }) => {
                    console.log(`Subscription ${subscription.id} completed for plan ${plan.name}`);
                },

                onSubscriptionUpdate: async ({ event, subscription }) => {
                    console.log(`Subscription ${subscription.id} updated`);
                },

                onSubscriptionCancel: async ({ event, subscription, stripeSubscription, cancellationDetails }) => {
                    console.log(`Subscription ${subscription.id} canceled`);
                },

                onSubscriptionDeleted: async ({ event, subscription, stripeSubscription }) => {
                    console.log(`Subscription ${subscription.id} deleted`);
                },

                getCheckoutSessionParams: async ({ user, session, plan, subscription }, request) => {
                    return {
                        params: {
                            allow_promotion_codes: true,
                            tax_id_collection: {
                                enabled: true
                            },
                            billing_address_collection: "required",
                            metadata: {
                                userId: user.id,
                                planName: plan.name
                            }
                        }
                    };
                }
            },

            onEvent: async (event) => {
                switch (event.type) {
                    case "invoice.paid":
                        console.log("Invoice paid:", event.data.object.id);
                        break;
                    case "payment_intent.succeeded":
                        console.log("Payment succeeded:", event.data.object.id);
                        break;
                }
            },
            schema: {
                subscription: {
                    modelName: "Subscription",
                    fields: {
                        plan: "free"
                    }
                }
            }
        })
    ],
    databaseHooks: {
        session: {
            create: {
                before: async (session) => {
                    const organization = await getActiveOrganization(session.userId);
                    return {
                        data: {
                            ...session,
                            activeOrganizationId: organization.id,
                        },
                    };
                },
            },
        },
    },
});

