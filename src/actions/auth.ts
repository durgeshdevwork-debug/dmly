// src/app/actions/auth.ts

"use server";

import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";
import { getS3FileUrl, uploadFileToS3 } from "@/lib/s3";
import { signInSchema, signUpSchema } from "@/validations/auth";
import { APIError } from "better-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

type AuthState = {
  error?: string;
  success?: boolean;
} | null;

export async function getUserSession() {
  await ConnectDatabase();
  const session = await auth.api.getSession({ headers: await headers() });
  return session;
}


export async function handleSignUp(
  prevState: any,
  formData: FormData
) {
  try {
    await ConnectDatabase();

    const rawData = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const parsed = signUpSchema.safeParse(rawData);

    if (!parsed.success) {
      return {
        error: parsed.error.issues[0].message,
        success: null,
      };
    }

    const { name, email, password } = parsed.data;

    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        callbackURL: "/pricing",
      },
    });

    return {
      success: { reason: "Your account has been created successfully. Please check your email to verify and activate it." },
      error: null,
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

export async function handleSignIn(
  prevState: any,
  formData: FormData
) {
  try {
    await ConnectDatabase();

    const rawData = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const parsed = signInSchema.safeParse(rawData);

    if (!parsed.success) {
      return {
        error: parsed.error.issues[0].message,
        success: null,
      };
    }

    const { email, password } = parsed.data;

    await auth.api.signInEmail({
      body: {
        email,
        password,
        callbackURL: "/",
      },
    });

    return {
      success: true,
      error: null,
    };
  } catch (err: any) {
    if (err instanceof APIError) {
      return {
        error: err.message,
        success: null,
      };
    }

    return {
      error: "Invalid email or password. Please try again.",
      success: null,
    };
  }
}

export async function handleSignOut(prevState: any, formData: FormData) {
  try {
    await ConnectDatabase();

    await auth.api.signOut({ headers: await headers() });
  } catch (error) {
    return { error: "Failed to sign out. Please try again." };
  }
  redirect("/sign-in");
}

export async function handleChangePassword(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const currentPassword = formData.get("currentPassword") as string;
    const newPassword = formData.get("newPassword") as string;

    await auth.api.changePassword({
      body: {
        currentPassword,
        newPassword
      },
      headers: await headers(),
      asResponse: true
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof APIError) {
      console.log(error.message, error.status);
    }
    return {
      error: error.message || "Failed to change password. Please try again."
    };
  }
}

export async function handleSendResetPassword(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const email = formData.get("email") as string;

    const res = await auth.api.forgetPassword({
      body: {
        email,
        redirectTo: "/reset-password"
      },
      asResponse: true
    });
    console.log("Reset password email sent:", res);

    return { success: true };
  } catch (error: any) {
    if (error instanceof APIError) {
      console.log(error.message, error.status);
    }
    return {
      error: error.message || "Failed to send reset email. Please try again."
    };
  }
}

export async function handleResetPassword(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  try {
    const token = formData.get("token") as string;
    const newPassword = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (!token) {
      return { error: "Invalid or expired reset token." };
    }

    if (!newPassword || newPassword.length < 8) {
      return { error: "Password must be at least 8 characters long." };
    }

    if (newPassword !== confirmPassword) {
      return { error: "Passwords do not match." };
    }

    await auth.api.resetPassword({
      body: { token, newPassword },
      asResponse: true,
    });

    return { success: true };
  } catch (error: any) {
    console.error("Password reset error:", error);

    if (error instanceof APIError) {
      return { error: error.message || "Invalid or expired token." };
    }

    return {
      error: "Something went wrong while resetting password. Please try again.",
    };
  }
}

export async function handleChangeEmail(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const newEmail = formData.get("newEmail") as string;
    const callbackURL = formData.get("callbackURL") as string || "/dashboard";

    await auth.api.changeEmail({
      body: {
        newEmail,
        callbackURL
      },
      headers: await headers(),
      asResponse: true
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof APIError) {
      console.log(error.message, error.status);
    }
    return {
      error: error.message || "Failed to change email. Please try again."
    };
  }
}

export async function handleResendVerificationEmail(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
    await ConnectDatabase();

    const email = (formData.get("email") as string) || undefined;
    const callbackURL = (formData.get("callbackURL") as string) || "/";

    if (!email) {
      return { error: "Email is required to resend verification." };
    }

    // Call Better Auth API to send verification email
    await auth.api.sendVerificationEmail?.({
      body: {
        email,
        callbackURL,
      },
      asResponse: true,
    });

    return { success: true };
  } catch (error: any) {
    if (error?.name === "APIError" || error?.status) {
      console.error("Resend verification error:", error?.message || error);
    }

    return {
      error: error?.message || "Failed to resend verification email. Please try again.",
    };
  }
}

export async function handleDeleteUser(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const password = formData.get("password") as string | null;
    const token = formData.get("token") as string | null;
    const callbackURL = formData.get("callbackURL") as string | null;

    const body: any = {};
    if (password) body.password = password;
    if (token) body.token = token;
    if (callbackURL) body.callbackURL = callbackURL;

    await auth.api.deleteUser({
      body,
      headers: await headers(),
      asResponse: true
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof APIError) {
      console.log(error.message, error.status);
    }
    return {
      error: error.message || "Failed to delete account. Please try again."
    };
  }
}

export async function handleUnlinkAccount(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
    const providerId = formData.get("providerId") as string;
    const accountId = formData.get("accountId") as string | null;

    const body: any = { providerId };
    if (accountId) body.accountId = accountId;

    await auth.api.unlinkAccount({
      body,
      headers: await headers(),
      asResponse: true
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof APIError) {
      console.log(error.message, error.status);
    }
    return {
      error: error.message || "Failed to unlink account. Please try again."
    };
  }
}

export async function handleUpdateProfile(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  try {
    const name = formData.get("name") as string;
    const imageFile = formData.get("image") as File | null;

    let imageUrl: string | undefined;

    if (imageFile && imageFile.size > 0) {
      const fileBuffer = Buffer.from(await imageFile.arrayBuffer());
      const key = `user_profiles/${Date.now()}-${imageFile.name}`;
      await uploadFileToS3(fileBuffer, key, imageFile.type);
      imageUrl = getS3FileUrl(key);
    }

    // ✅ Update user profile (name and/or image)
    await auth.api.updateUser({
      body: {
        name,
        ...(imageUrl ? { image: imageUrl } : {}),
      },
      headers: await headers(),
      asResponse: true,
    });

    return { success: true };
  } catch (error: any) {
    if (error instanceof APIError) {
      console.error(error.message, error.status);
    }

    return {
      error: error.message || "Failed to update profile. Please try again.",
    };
  }
}
