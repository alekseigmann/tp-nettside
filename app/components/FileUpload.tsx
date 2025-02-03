// components/FileUpload.tsx
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import type { ControllerRenderProps, FieldError } from "react-hook-form";

interface FileUploadProps {
  field: ControllerRenderProps<any, "logo">;
  error?: FieldError;
}

const FileUpload: React.FC<FileUploadProps> = ({ field, error }) => {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles && acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        field.onChange(file); // Update form state with the selected file
        setPreview(URL.createObjectURL(file)); // Create a preview URL
      }
    },
    [field],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
    },
    multiple: false,
  });

  useEffect(() => {
    // If a new file is selected, set the preview
    if (field.value) {
      const objectUrl = URL.createObjectURL(field.value);
      setPreview(objectUrl);

      // Cleanup the object URL when the component unmounts or when a new file is selected
      return () => {
        URL.revokeObjectURL(objectUrl);
        setPreview(null);
      };
    }
    setPreview(null);
  }, [field.value]);

  return (
    <div className="file-upload">
      <div
        {...getRootProps()}
        className={`dropzone p-4 border-2 rounded-md text-center cursor-pointer ${
          isDragActive ? "border-blue-500" : "border-gray-300"
        }`}
      >
        <input {...getInputProps()} />
        {preview ? (
          <div>
            <p>Selected file: {field.value?.name}</p>
            <img
              src={preview}
              alt="Logo Preview"
              className="mt-2 w-32 h-32 object-contain"
            />
          </div>
        ) : (
          <p>Drag and drop an image here, or click to select a file.</p>
        )}
      </div>
      {error && <p className="text-red-500 text-sm mt-2">{error.message}</p>}
    </div>
  );
};

export default FileUpload;
