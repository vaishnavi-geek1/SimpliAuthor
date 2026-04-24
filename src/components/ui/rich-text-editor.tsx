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
  plugins = ["autolink", "lists", "link"],
  toolbar = "fontfamily fontsize | bold italic underline forecolor backcolor bullist numlist link",
  init,
  ...props
}) => {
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
        placeholder: placeholder,
        content_style: DEFAULT_CONTENT_STYLE,
        ...init,
      }}
    />
  );
};

export default RichTextEditor;
