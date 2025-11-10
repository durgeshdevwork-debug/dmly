// src/app/actions/auth.ts

"use server";

import { auth } from "@/lib/auth";
import { ConnectDatabase } from "@/lib/db";
import { getS3FileUrl, uploadFileToS3 } from "@/lib/s3";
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

export async function handleSignUp(prevState: AuthState, formData: FormData): Promise<AuthState> {
  try {
      await ConnectDatabase();

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    await auth.api.signUpEmail({
      body: { name, email, password, callbackURL: "/dashboard" },
      asResponse: true
    },
    );
    return { success: true };
  } catch (error: any) {
    // Return the specific error message from Better Auth
    if (error instanceof APIError) {
      console.log(error.message, error.status)
    }
    return {
      error: error.message || "Failed to create account. Please try again."
    };
  }
}

export async function handleSignIn(prevState: AuthState, formData: FormData): Promise<AuthState> {

  try {
      await ConnectDatabase();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    await auth.api.signInEmail({
      body: { email, password, callbackURL: "/dashboard" },
      asResponse: true
    });
    return { success: true };
  } catch (error: any) {
    // Return the specific error message from Better Auth
    if (error instanceof APIError) {
      console.log(error.message, error.status)
    }
    return {
      error: error.message || "Invalid email or password. Please try again."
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
