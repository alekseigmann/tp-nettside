import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

export default function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <ReactQuill
      theme="snow"
      value={value}
      onChange={onChange}
      className="h-full bg-white"
      modules={{
        toolbar: [
          [{ size: ["small", false, "large", "huge"] }], // Text size dropdown
          ["bold", "italic", "underline"], // Formatting
          [{ list: "ordered" }, { list: "bullet" }], // Lists
          ["link", "clean"], // Links and clear formatting
        ],
      }}
      formats={[
        "size", // Include size format
        "bold",
        "italic",
        "underline",
        "list",
        "bullet",
        "link",
      ]}
    />
  );
}
