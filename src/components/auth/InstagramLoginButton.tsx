'use client'

import { Button } from "@/components/ui/button"
import { useSearchParams } from "next/navigation"

const INSTAGRAM_CLIENT_ID = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID!
const INSTAGRAM_REDIRECT_URI = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI!

const scopes = [
    "instagram_business_basic",
    "instagram_business_content_publish",
    "instagram_business_manage_comments",
    "instagram_business_manage_messages"
]

const InstagramLoginButton = () => {
    const searchParams = useSearchParams()
    const error = searchParams.get('error')
    const errorMsg = searchParams.get('error_description') || searchParams.get('msg')
    const successToken = searchParams.get('token')

    const handleInstagramLogin = () => {
        // Generate random state for CSRF protection
        const state = Math.random().toString(36).substring(2, 15)
        sessionStorage.setItem('ig_oauth_state', state)
        
        const authUrl = new URL('https://api.instagram.com/oauth/authorize')
        authUrl.searchParams.append('client_id', INSTAGRAM_CLIENT_ID)
        authUrl.searchParams.append('redirect_uri', INSTAGRAM_REDIRECT_URI)
        authUrl.searchParams.append('scope', scopes.join(','))
        authUrl.searchParams.append('response_type', 'code')
        authUrl.searchParams.append('state', state)

        window.location.href = authUrl.toString()
    }

    // Handle success/error from callback
    if (error || errorMsg) {
        return (
            <div className="p-4 border rounded-lg bg-destructive/10 text-destructive">
                <p>Instagram auth failed: {errorMsg || error}</p>
                <Button onClick={handleInstagramLogin} className="mt-2">
                    Try Again
                </Button>
            </div>
        )
    }

    if (successToken) {
        return (
            <div className="p-4 border rounded-lg bg-green-100 text-green-800">
                <p>✅ Instagram connected successfully!</p>
                <Button variant="outline" className="mt-2">
                    Manage Connection
                </Button>
            </div>
        )
    }

    return (
        <Button onClick={handleInstagramLogin}>
            Connect Instagram Business Account
        </Button>
    )
}

export default InstagramLoginButton
