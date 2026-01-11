import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state'); // Optional for CSRF

  if (!code) {
    return Response.redirect('/error?msg=no_code');
  }

  try {
    const tokenResponse = await fetch('https://api.instagram.com/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.INSTAGRAM_CLIENT_ID!,
        client_secret: process.env.INSTAGRAM_CLIENT_SECRET!,
        grant_type: 'authorization_code',
        redirect_uri: process.env.INSTAGRAM_REDIRECT_URI!,
        code,
      }),
    });

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;

    // Store token (DB/session), get user info via /me?fields=id,username
    // Redirect to dashboard/success
    const sessionToken = btoa(JSON.stringify({ accessToken, igUserId: tokenData.user_id }));
    const redirectUrl = `/dashboard?token=${sessionToken}`; // Secure with httpOnly cookie instead

    return Response.redirect(redirectUrl);
  } catch (error) {
    console.error('Instagram token exchange failed:', error);
    return Response.redirect('/error?msg=token_error');
  }
}
