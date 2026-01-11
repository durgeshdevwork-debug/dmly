"use server"

import { redirect } from "next/navigation";

export const onOAuthInstagram =async (strategy: "INSTAGRAM" | "CRM") => {
  if (strategy === "INSTAGRAM") {
    const authUrl = new URL('https://api.instagram.com/oauth/authorize');
    authUrl.searchParams.append('client_id', process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID!);
    authUrl.searchParams.append('redirect_uri', process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI!);
    authUrl.searchParams.append('scope', 'instagram_business_basic,instagram_business_content_publish,instagram_business_manage_comments,instagram_business_manage_messages');
    authUrl.searchParams.append('response_type', 'code');
    authUrl.searchParams.append('state', Math.random().toString(36).substring(2, 15));
    
    redirect(authUrl.toString());
  } else {
    console.log("CRM Auth - implement Salesforce OAuth");
  }
};
