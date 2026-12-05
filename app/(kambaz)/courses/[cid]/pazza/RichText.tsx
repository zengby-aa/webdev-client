"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { createElement, type ReactNode } from "react";

export const hasText = (value: string): boolean => /"text"\s*:\s*"[^"]*\S[^"]*"/.test(value);

export function RichEditor({ initial, change }: { initial: string; change: (value: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] } })],
    content: initial ? JSON.parse(initial) : undefined,
    immediatelyRender: false,
    editorProps: { attributes: { "aria-label": "Details", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => change(editor.isEmpty ? "" : JSON.stringify(editor.getJSON())),
  });
  return <div className="pz-editor">
    <div className="pz-tools">
      <button type="button" onClick={() => editor?.chain().focus().toggleBold().run()}><b>Bold</b></button>
      <button type="button" onClick={() => editor?.chain().focus().toggleItalic().run()}><i>Italic</i></button>
      <button type="button" onClick={() => editor?.chain().focus().toggleBulletList().run()}>Bullets</button>
      <button type="button" onClick={() => editor?.chain().focus().toggleOrderedList().run()}>Numbered list</button>
      <button type="button" onClick={() => editor?.chain().focus().toggleCodeBlock().run()}>Code block</button>
    </div>
    <EditorContent editor={editor} />
  </div>;
}

type RichNode = { type: string; text?: string; content?: RichNode[]; marks?: { type: string }[]; attrs?: { level?: number } };
const tags: Record<string, string> = { paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li", blockquote: "blockquote", codeBlock: "pre", hardBreak: "br", horizontalRule: "hr" };
const marks: Record<string, string> = { bold: "strong", italic: "em", strike: "s", code: "code", underline: "u" };
function renderNode(node: RichNode, key = 0): ReactNode {
  if (!node || typeof node !== "object") return null;
  if (node.type === "text") {
    return <span key={key}>{(Array.isArray(node.marks) ? node.marks : []).reduce<ReactNode>((child, mark) =>
      Object.hasOwn(marks, mark?.type) ? createElement(marks[mark.type], null, child) : child,
    typeof node.text === "string" ? node.text : "")}</span>;
  }
  const tag = node.type === "heading" ? (node.attrs?.level === 3 ? "h3" : "h2") :
    Object.hasOwn(tags, node.type) ? tags[node.type] : "div";
  if (tag === "br" || tag === "hr") return createElement(tag, { key });
  return createElement(tag, { key }, Array.isArray(node.content) ? node.content.map(renderNode) : null);
}

export function RichContent({ value }: { value: string }) {
  try { return <div className="pz-rich">{renderNode(JSON.parse(value))}</div>; }
  catch { return <p className="pz-plain">{value}</p>; }
}

export function richText(value: string): string {
  function plain(node: RichNode): string {
    if (!node || typeof node !== "object") return "";
    if (typeof node.text === "string") return node.text;
    if (!Array.isArray(node.content)) return "";
    return node.content.map(plain).join(node.type === "paragraph" ? "" : " ");
  }
  try { return plain(JSON.parse(value)); }
  catch { return value; }
}
