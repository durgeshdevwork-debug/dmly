"use client";

import { useState } from "react";
import {
    AlertCircleIcon,
    PaperclipIcon,
    UploadIcon,
    XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils"; // shadcn helper
import { formatBytes, useFileUpload } from "@/hooks/use-file-upload";

interface ImageUploadFieldProps {
    name: string; // form field name
    defaultUrl?: string;
}

export default function ImageUploadField({ name, defaultUrl }: ImageUploadFieldProps) {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const [preview, setPreview] = useState<string | null>(defaultUrl || null);

    const [
        { files, isDragging, errors },
        {
            handleDragEnter,
            handleDragLeave,
            handleDragOver,
            handleDrop,
            openFileDialog,
            removeFile,
            getInputProps,
        },
    ] = useFileUpload({
        maxSize,
        accept: { "image/*": [] }, // ✅ only images
    });

    const file = files[0];

    // When user selects file, create local preview for instant feedback
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => setPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="flex flex-col gap-3">
            <div
                role="button"
                onClick={openFileDialog}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                data-dragging={isDragging || undefined}
                className={cn(
                    "relative flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-input p-4 transition-colors hover:bg-accent/50",
                    "focus-within:ring-2 focus-within:ring-ring/50",
                    "data-[dragging=true]:bg-accent/50"
                )}
            >
                <input
                    {...getInputProps()}
                    name={name}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 z-10 opacity-0 cursor-pointer"
                />

                {preview ? (
                    <img
                        src={preview}
                        alt="Preview"
                        className="h-32 w-32 rounded-lg object-cover"
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center text-center pointer-events-none">
                        <div className="mb-2 flex size-11 shrink-0 items-center justify-center rounded-full border bg-background">
                            <UploadIcon className="size-4 opacity-60" />
                        </div>
                        <p className="mb-1.5 text-sm font-medium">Upload profile image</p>
                        <p className="text-xs text-muted-foreground">
                            Drag & drop or click to browse (max {formatBytes(maxSize)})
                        </p>
                    </div>
                )}
            </div>

            {errors.length > 0 && (
                <div className="flex items-center gap-1 text-xs text-destructive" role="alert">
                    <AlertCircleIcon className="size-3 shrink-0" />
                    <span>{errors[0]}</span>
                </div>
            )}

            {file && (
                <div className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 bg-muted/50">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <PaperclipIcon className="size-4 shrink-0 opacity-60" />
                        <p className="truncate text-[13px] font-medium">{file.file.name}</p>
                    </div>
                    <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8 text-muted-foreground/80 hover:text-foreground"
                        onClick={() => {
                            removeFile(file.id);
                            setPreview(null);
                        }}
                    >
                        <XIcon className="size-4" />
                    </Button>
                </div>
            )}
        </div>
    );
}
