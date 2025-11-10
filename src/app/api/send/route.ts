import { sendAuthEmail } from '@/lib/email';
import { auth } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const session = await auth.api.getSession();
        if (!session) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { email, type } = body;

        if (!email || !type) {
            return Response.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Generate OTP and send email
        const data = await sendAuthEmail({
            email,
            otp: Math.random().toString().slice(2, 8), // Simple example, better to use crypto
            type,
        });

        return Response.json({ success: true, data });
    } catch (error) {
        console.error('Email sending error:', error);
        return Response.json(
            { error: 'Failed to send email' },
            { status: 500 }
        );
    }
}