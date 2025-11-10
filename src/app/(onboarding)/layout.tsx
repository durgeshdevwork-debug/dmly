import React from 'react'

type Props = {
    children: React.ReactNode
}

const OnboardingLayout = (props: Props) => {
    return (
        <div className="min-h-screen bg-background">
           
            <main className="flex min-h-[calc(100vh-3.5rem)] flex-1 flex-col">
                {props.children}
            </main>
        </div>
    )
}

export default OnboardingLayout