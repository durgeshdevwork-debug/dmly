import React from 'react'
import { BreadcrumbHeader } from '@/components/global/BreadcrumbHeader'
import PageContent from '@/components/global/PageContent'
import { AccountManager } from '@/components/auth/AccountManager'

type Props = {}

const AccountPage = (props: Props) => {
    return (
        <>
            <AccountManager />
        </>
    )
}

export default AccountPage