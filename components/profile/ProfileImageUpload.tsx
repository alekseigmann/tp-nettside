"use client";

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Camera, Loader2, Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { createClient } from "@/utils/supabase/client";

interface ProfileImageUploadProps {
  userId: string;
  currentImageUrl: string | null;
  firstName?: string;
  lastName?: string;
  onSuccess?: (url: string) => void;
  onError?: (error: Error) => void;
}

export default function ProfileImageUpload({
  userId,
  currentImageUrl,
  firstName,
  lastName,
  onSuccess,
  onError,
}: ProfileImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(currentImageUrl);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    try {
      setIsUploading(true);

      // Validate file type
      if (!file.type.startsWith("image/")) {
        const error = new Error(
          "Ugyldig filtype. Vennligst last opp et bilde."
        );
        toast.error(error.message);
        if (onError) onError(error);
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        const error = new Error(
          "Filen er for stor. Vennligst last opp et bilde mindre enn 5MB."
        );
        toast.error(error.message);
        if (onError) onError(error);
        return;
      }

      // Initialize Supabase client
      const supabase = createClient();

      // Generate a unique filename
      const fileExt = file.name.split(".").pop();
      const fileName = `profile/${userId}/${Date.now()}.${fileExt}`;

      // Create a preview URL for immediate feedback
      const objectUrl = URL.createObjectURL(file);
      setImageUrl(objectUrl);

      // Upload directly to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("images")
        .upload(fileName, file, {
          upsert: true,
        });

      if (uploadError) {
        console.error("Upload error:", uploadError);
        throw new Error(uploadError.message);
      }

      // Get the public URL
      const { data: urlData } = supabase.storage
        .from("images")
        .getPublicUrl(fileName);

      const publicUrl = urlData.publicUrl;

      console.log("Image uploaded successfully. Public URL:", publicUrl);

      // Update image in the Student table
      const { error: updateError } = await supabase
        .from("Student")
        .update({ profile_image_url: publicUrl })
        .eq("id", userId);

      if (updateError) {
        console.error("Database update error:", updateError);
        throw new Error(updateError.message);
      }

      // Also update the user metadata to keep it in sync
      const { error: metadataError } = await supabase.auth.updateUser({
        data: { profile_image_url: publicUrl },
      });

      if (metadataError) {
        console.error("Metadata update error:", metadataError);
        // Don't throw here, as the database update was successful
      }

      // Update the state
      setImageUrl(publicUrl);

      // Call onSuccess callback if provided
      if (onSuccess) onSuccess(publicUrl);

      toast.success("Profilbilde oppdatert");
    } catch (error) {
      console.error("Error uploading profile picture:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Ukjent feil";
      toast.error(`Kunne ikke laste opp bilde: ${errorMessage}`);

      // Reset preview if upload failed
      setImageUrl(currentImageUrl);

      // Call onError callback if provided
      if (onError && error instanceof Error) onError(error);
    } finally {
      setIsUploading(false);
    }
  };

  // Setup dropzone
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        handleFileUpload(acceptedFiles[0]);
      }
    },
    accept: {
      "image/*": [],
    },
    maxFiles: 1,
    multiple: false,
    noClick: false, // Enable click to open file dialog
    noKeyboard: false, // Enable keyboard navigation
  });

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();

    // Initialize Supabase client
    const supabase = createClient();

    // Update database to remove the image URL
    supabase
      .from("Student")
      .update({ profile_image_url: null })
      .eq("id", userId)
      .then(({ error }) => {
        if (error) {
          console.error("Error removing profile image:", error);
          toast.error(`Kunne ikke fjerne profilbilde: ${error.message}`);
          return;
        }

        // Also clear the profile image URL from user metadata
        supabase.auth
          .updateUser({
            data: { profile_image_url: null },
          })
          .then(({ error: metadataError }) => {
            if (metadataError) {
              console.error("Error updating user metadata:", metadataError);
              // Don't show an error to the user, as the database update was successful
            }
          });

        // Update state
        setImageUrl(null);

        // Call onSuccess callback with null value
        if (onSuccess) onSuccess("");

        toast.success("Profilbilde fjernet");
      });
  };

  const initials =
    firstName && lastName ? `${firstName[0]}${lastName[0]}` : "?";

  return (
    <div className="flex flex-col items-center">
      <div {...getRootProps()} className="relative cursor-pointer">
        <input {...getInputProps()} />
        <div className="relative">
          <Avatar className="h-20 w-20">
            <AvatarImage
              src={imageUrl || ""}
              alt={
                firstName && lastName ? `${firstName} ${lastName}` : "Profile"
              }
            />
            <AvatarFallback className="text-xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="absolute bottom-0 right-0 rounded-full bg-primary p-1 text-white">
            {isUploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </div>
          {isDragActive && (
            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-primary/20">
              <Upload className="h-8 w-8 text-primary" />
            </div>
          )}
        </div>
      </div>

      {imageUrl && (
        <div className="mt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto p-0 text-xs text-muted-foreground"
            onClick={handleRemoveImage}
          >
            <X className="h-3 w-3 mr-1" />
            Fjern
          </Button>
        </div>
      )}

      <p className="text-xs text-muted-foreground mt-1">
        Klikk for å endre bilde
      </p>
    </div>
  );
}
