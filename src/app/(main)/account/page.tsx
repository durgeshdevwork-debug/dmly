import React from 'react'
import { BreadcrumbHeader } from '@/components/global/BreadcrumbHeader'
import PageContent from '@/components/global/PageContent'
import { AccountManager } from '@/components/auth/AccountManager'

type Props = {}

const AccountPage = (props: Props) => {
    return (
        <>
            <BreadcrumbHeader />
            <PageContent>
                <div className='mb-6'>
                      <h2>Settings</h2>
                <p>Manage your account settings and set e-mail preferences.</p>
                </div>
               <AccountManager />
            </PageContent>
        </>
    )
}

export default AccountPage