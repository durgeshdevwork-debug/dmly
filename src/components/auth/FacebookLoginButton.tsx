"use client"

import React, { useEffect } from 'react'
import { Button } from '@/components/ui/button'

declare global {
    interface Window {
        FB: any
    }
}

const FacebookLoginButton = () => {
    useEffect(() => {
        // Define fbAsyncInit function first
        window.fbAsyncInit = function () {
            window.FB.init({
                appId: process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID || '',
                cookie: true,
                xfbml: false,
                version: 'v16.0',
            });
        };

        // Dynamically inject Facebook SDK script
        if (!document.getElementById('facebook-jssdk')) {
            const script = document.createElement('script');
            script.id = 'facebook-jssdk';
            script.src = 'https://connect.facebook.net/en_US/sdk.js';
            document.body.appendChild(script);
        }
    }, []);


    // This callback handles login response
    const statusChangeCallback = (response) => {
        if (response.status === 'connected') {
            // User is logged in to Facebook & your app
            const { accessToken, userID } = response.authResponse
            // Fetch Instagram or Facebook user data here
            console.log('Access Token:', accessToken)
            console.log('User ID:', userID)
            // Redirect or fetch profile data from backend
        } else {
            // Not logged in or not authorized
            alert('Please login to continue.')
        }
    }

    // Trigger Facebook Login
    const handleLogin = () => {
        window.FB.login(statusChangeCallback, { scope: 'public_profile,email' })
    }

    return (
        <div>
            <Button onClick={handleLogin}>Connect Instagram</Button>
        </div>
    )
}

export default FacebookLoginButton
