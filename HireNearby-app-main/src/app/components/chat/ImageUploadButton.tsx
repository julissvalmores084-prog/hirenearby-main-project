import React, { useRef } from "react";
import { ImagePlus } from "lucide-react";
import { Button } from "../ui/button";

interface ImageUploadButtonProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export default function ImageUploadButton({ onFileSelect, disabled }: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          onFileSelect(file);
          e.currentTarget.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        <ImagePlus className="w-4 h-4" />
      </Button>
    </>
  );
}
