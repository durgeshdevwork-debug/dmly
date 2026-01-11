// app/organizations/_components/CreateOrganizationDialog.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { createOrganization } from "@/actions/organization-queries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import { Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import FileUpload from "@/components/ui/FileUpload";
import { getUserSession } from "@/actions/auth";

type Props = {
  userId: string;
};

export function CreateOrganizationDialog({ userId }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [state, formAction, pending] = useActionState(createOrganization, null);

  const handleFileSelect = (file: File | null) => {
    setLogoFile(file);
  };

  const handleSubmit = async (formData: FormData) => {
    formData.set("userId", userId);
    if (logoFile) {
      formData.set("logo", logoFile);
    }
    await formAction(formData);
  };

  if (state?.success) {
    setTimeout(() => {
      setOpen(false);
      router.push("/organization");
    }, 1500);
  }

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button>New organization</Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Your Organization</DialogTitle>
            <DialogDescription>
              Set up your workspace to collaborate with your team
            </DialogDescription>
          </DialogHeader>

          <form action={handleSubmit} className="space-y-6">
            {/* Organization Name */}
            <div className="space-y-2">
              <Label htmlFor="name">
                Organization Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                placeholder="Acme Inc."
                required
                disabled={pending}
              />
              <p className="text-sm text-muted-foreground">
                This will be visible to all members of your organization
              </p>
            </div>

            {/* Logo Upload */}
            <div className="space-y-2">
              <Label>Organization Logo (Optional)</Label>
              <FileUpload onFileSelect={handleFileSelect} />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="metadata">
                Description <span className="text-destructive">*</span>
              </Label>
              <Input
                id="metadata"
                name="metadata"
                placeholder="Brief description of your organization"
                required
                disabled={pending}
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={pending}
                className="w-40"
              >
                {pending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Organization"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
