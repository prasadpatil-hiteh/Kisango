"use client";

import { useState, useEffect, useRef } from "react";
import { UploadCloud, File as FileIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  label: string;
}

export function FileUpload({ onFileSelect, label }: FileUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isUploading && file) {
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 95) {
            clearInterval(interval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);

      const timeout = setTimeout(() => {
        setIsUploading(false);
      }, 2500);

      return () => {
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
  }, [isUploading, file]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      onFileSelect(selectedFile);
      setIsUploading(true);
      setUploadProgress(0);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    onFileSelect(null);
    setIsUploading(false);
    setUploadProgress(0);
    if (inputRef.current) {
        inputRef.current.value = "";
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
        setFile(droppedFile);
        onFileSelect(droppedFile);
        setIsUploading(true);
        setUploadProgress(0);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-foreground">{label}</p>
      {file ? (
        <div className="border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-3">
                 <FileIcon className="h-6 w-6 text-muted-foreground" />
                 <div className="text-sm">
                    <p className="font-semibold truncate max-w-[150px] sm:max-w-xs">{file.name}</p>
                    <p className="text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
                 </div>
             </div>
             <Button variant="ghost" size="icon" onClick={handleRemoveFile}>
                <X className="h-4 w-4" />
             </Button>
          </div>
          {isUploading ? (
            <Progress value={uploadProgress} />
          ) : (
            <p className="text-sm text-green-600 font-medium">Upload complete!</p>
          )}
        </div>
      ) : (
        <div
          className="relative border-2 border-dashed border-muted-foreground/50 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => inputRef.current?.click()}
        >
          <UploadCloud className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-2 text-sm text-muted-foreground">
            Click or drag file to upload
          </p>
          <Input
            ref={inputRef}
            type="file"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileChange}
          />
        </div>
      )}
    </div>
  );
}
