'use client'

import React, { useState, useActionState } from "react";
import { createOrganization } from "@/actions/organization-queries";
import FileUpload from "@/components/ui/FileUpload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { redirect } from "next/navigation";

const CreateOrganization = ({ user }) => {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [state, formAction, pending] = useActionState(createOrganization, null);

  const handleFileSelect = (file: File | null) => {
    setLogoFile(file);
  };

  const handleSubmit = async (formData: FormData) => {
    // Ensure userId is always included
    formData.set("userId", user.id);

    // Attach the logo file if selected
    if (logoFile) {
      formData.set("logo", logoFile);
    }

    await formAction(formData);
  };
  if(state?.success){
    // Redirect after successful creation
    redirect("/orga");
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Create Your Organization</h2>
        <p className="text-muted-foreground mt-1">
          Set up your workspace to collaborate with your team
        </p>
      </div>

      <form action={handleSubmit} className="space-y-6">
        {/* Organization Name */}
        <div className="space-y-2">
          <Label htmlFor="name">
            Organization Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="name"
            name="name"
            placeholder="Acme Inc."
            required
            disabled={pending}
            className="w-full"
          />
          <p className="text-sm text-muted-foreground">
            This will be visible to all members of your organization
          </p>
        </div>

        {/* Logo Upload */}
        <div className="space-y-2">
          <Label htmlFor="logo">Organization Logo (Optional)</Label>
          <FileUpload onFileSelect={handleFileSelect} />
        </div>

        {/* Metadata */}
        <div className="space-y-2">
          <Label htmlFor="metadata">
            Description <span className="text-red-500">*</span>
          </Label>
          <Input
            id="metadata"
            name="metadata"
            placeholder="Brief description of your organization"
            required
            disabled={pending}
            className="w-full"
          />
        </div>

        {/* Status Messages */}
        {state?.success && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Organization created successfully! Redirecting...
            </AlertDescription>
          </Alert>
        )}

        {state?.error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={pending}
          className="w-full"
          size="lg"
        >
          {pending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Organization...
            </>
          ) : (
            "Create Organization"
          )}
        </Button>
      </form>
    </div>
  );
};

export default CreateOrganization;