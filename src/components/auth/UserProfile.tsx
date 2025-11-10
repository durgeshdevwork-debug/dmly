"use client"

import React, { useActionState, useState } from "react"
import { handleUpdateProfile } from "@/actions/auth"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import ImageUploadField from "../ui/ImageUploadField"

interface User {
    name: string
    email: string
    emailVerified: boolean
    image: string | null
    createdAt: string
    updatedAt: string
    id: string
}

type Props = {
    user: User
}

export default function UserProfile({ user }: Props) {
    const [state, formAction] = useActionState(handleUpdateProfile, null)
    
    return (
        <div className="space-y-6">
            <Card className="p-6">
                <form action={formAction} className="space-y-4">
                    <div className="space-y-2">
                        <ImageUploadField name="image" defaultUrl={user?.image} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="name">Name</Label>
                        <Input
                            id="name"
                            name="name"
                            defaultValue={user?.name}
                            placeholder="Your name"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label>Email</Label>
                        <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">{user?.email}</span>
                            <Badge variant={user?.emailVerified ? "success" : "secondary"}>
                                {user?.emailVerified ? "✓ Verified" : "⚠️ Not Verified"}
                            </Badge>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Member Since</Label>
                        <div className="text-muted-foreground">
                            {new Date(user?.createdAt).toLocaleDateString(undefined, {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </div>
                    </div>

                    {state?.error && (
                        <div className="text-red-500 text-sm">{state.error}</div>
                    )}
                    {state?.success && (
                        <div className="text-green-500 text-sm">
                            Profile updated successfully!
                        </div>
                    )}

                    <Button type="submit" className="w-full">
                        Save Changes
                    </Button>
                </form>
            </Card>
        </div>
    )
}
