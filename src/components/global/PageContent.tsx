import React from 'react'

type Props = {
    children?: React.ReactNode
}

const PageContent = (props: Props) => {
    return (
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            {/* Your main dashboard content */}
            <h1 className="text-2xl font-semibold">{props.children}</h1>
        </div>
    )
}

export default PageContent