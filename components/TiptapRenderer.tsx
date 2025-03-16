"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";

interface TiptapRendererProps {
  content: string;
  className?: string;
}

export default function TiptapRenderer({
  content,
  className,
}: TiptapRendererProps) {
  // Create a read-only editor instance to render the content
  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: true,
        HTMLAttributes: {
          class: "text-tpBlue underline",
        },
      }),
    ],
    content,
    editable: false, // This makes it read-only
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none",
      },
    },
  });

  if (!editor) {
    return null;
  }

  return (
    <div className={className}>
      <EditorContent editor={editor} />
    </div>
  );
}
