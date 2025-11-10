
// after signup user send to this page for the checking verification 
import { BoxesIcon } from 'lucide-react'
import React from 'react'

type Props = {}

const EmailVerification = (props: Props) => {
    return (
        <div>
            <BoxesIcon />
            <h2>Check your email  inbox</h2>
            <p>
                We sent you an verification link. please check and click on verify button. If you didn't receive an email , send again
            </p>
        </div>
    )
}

export default EmailVerification