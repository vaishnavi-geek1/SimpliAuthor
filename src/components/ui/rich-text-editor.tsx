"use client";

import React from "react";
import { Editor as TinyMCEEditor, IAllProps } from "@tinymce/tinymce-react";

interface RichTextEditorProps extends Omit<IAllProps, 'init'> {
  height?: number;
  maxHeight?: number;
  placeholder?: string;
  plugins?: string[];
  toolbar?: string;
  init?: any;
}

const DEFAULT_FONT_FAMILY = "Inter=Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif; Arial=arial,helvetica,sans-serif; Arial Black=arial black,avant garde; Book Antiqua=book antiqua,palatino; Comic Sans MS=comic sans ms,sans-serif; Courier New=courier new,courier; Georgia=georgia,palatino; Helvetica=helvetica; Impact=impact,chicago; Oswald=oswald; Tahoma=tahoma,arial,helvetica,sans-serif; Terminal=terminal,monaco; Times New Roman=times new roman,times; Trebuchet MS=trebuchet ms,geneva; Verdana=verdana,geneva";

const DEFAULT_CONTENT_STYLE = 'body { font-family:Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"; font-size:14px; padding: 0; }';

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  height = 300,
  maxHeight,
  placeholder,
  plugins = [
    "autolink", "lists", "link", "image", "charmap", "preview", 
    "searchreplace", "visualblocks", "code", "fullscreen", 
    "insertdatetime", "media", "table", "help", "wordcount"
  ],
  toolbar = "fontfamily fontsize lineheight | bold italic underline strikethrough | alignleft aligncenter alignright alignjustify | forecolor backcolor | bullist numlist outdent indent | removeformat | charmap | link image media | code",
  init,
  ...props
}) => {
  React.useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target && typeof target.closest === 'function' && target.closest(".tox-tinymce-aux, .moxman-window, .tam-assetmanager-root") !== null) {
        e.stopImmediatePropagation();
      }
    };

    document.addEventListener("focusin", handleFocusIn, true); // Use capture phase
    return () => document.removeEventListener("focusin", handleFocusIn, true);
  }, []);

  return (
    <TinyMCEEditor
      tinymceScriptSrc="/tinymce/tinymce.min.js"
      {...props}
      init={{
        license_key: "gpl",
        height: height,
        max_height: maxHeight || height,
        menubar: false,
        statusbar: false,
        branding: false,
        plugins: plugins,
        toolbar: toolbar,
        toolbar_mode: 'floating',
        font_family_formats: DEFAULT_FONT_FAMILY,
        font_size_formats: "6pt 7pt 8pt 9pt 10pt 11pt 12pt 13pt 14pt 15pt 16pt 17pt 18pt 20pt 22pt 24pt 26pt 28pt 32pt 36pt 40pt 44pt 48pt 54pt 60pt 66pt 72pt 80pt 88pt 96pt 104pt 112pt 120pt 128pt 136pt 144pt",
        line_height_formats: "1 1.2 1.4 1.6 1.8 2 2.5 3 4",
        placeholder: placeholder,
        content_style: DEFAULT_CONTENT_STYLE,
        setup: (editor) => {
          if (init?.setup) {
            init.setup(editor);
          }
        },
        ...init,
      }}
    />
  );
};

export default RichTextEditor;
