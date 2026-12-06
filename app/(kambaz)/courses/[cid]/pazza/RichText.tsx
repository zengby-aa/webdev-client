"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { createElement, type ReactNode } from "react";
import { FaBold, FaCode, FaItalic, FaListOl, FaListUl, FaQuoteLeft, FaRedo, FaUnderline, FaUndo } from "react-icons/fa";
import { FiMinus } from "react-icons/fi";

export const hasText = (value: string): boolean => /"text"\s*:\s*"[^"]*\S[^"]*"/.test(value);

export function RichEditor({ initial, change }: { initial: string; change: (value: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] } })],
    content: initial ? JSON.parse(initial) : undefined,
    immediatelyRender: false,
    editorProps: { attributes: { "aria-label": "Details", role: "textbox", "aria-multiline": "true" } },
    onUpdate: ({ editor }) => change(editor.isEmpty ? "" : JSON.stringify(editor.getJSON())),
  });
  const activeFormats = useEditorState({
    editor,
    selector: ({ editor }) => ["bold", "italic", "underline", "bulletList", "orderedList", "blockquote", "codeBlock"]
      .filter((format) => editor?.isActive(format)),
  });
  const format = [
    { label: "Bold", icon: FaBold, name: "bold", run: () => editor?.chain().focus().toggleBold().run() },
    { label: "Italic", icon: FaItalic, name: "italic", run: () => editor?.chain().focus().toggleItalic().run() },
    { label: "Underline", icon: FaUnderline, name: "underline", run: () => editor?.chain().focus().toggleUnderline().run() },
  ];
  const insert = [
    { label: "Quote", icon: FaQuoteLeft, name: "blockquote", run: () => editor?.chain().focus().toggleBlockquote().run() },
    { label: "Code block", icon: FaCode, name: "codeBlock", run: () => editor?.chain().focus().toggleCodeBlock().run() },
    { label: "Divider", icon: FiMinus, run: () => editor?.chain().focus().setHorizontalRule().run() },
  ];
  const groups = [
    format,
    [
      { label: "Bulleted list", icon: FaListUl, name: "bulletList", run: () => editor?.chain().focus().toggleBulletList().run() },
      { label: "Numbered list", icon: FaListOl, name: "orderedList", run: () => editor?.chain().focus().toggleOrderedList().run() },
    ],
    insert,
    [
      { label: "Undo", icon: FaUndo, run: () => editor?.chain().focus().undo().run() },
      { label: "Redo", icon: FaRedo, run: () => editor?.chain().focus().redo().run() },
    ],
  ];
  return <div className="pz-editor">
    <div className="pz-editor-menus" role="group" aria-label="Editor menus">
      {[{ label: "Insert", items: insert }, { label: "Format", items: format }].map(({ label, items }) =>
        <details key={label} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}>
          <summary>{label}</summary>
          <div className="pz-editor-menu">
            {items.map((item) => <button key={item.label} type="button" disabled={!editor}
              onMouseDown={(event) => event.preventDefault()} onClick={(event) => {
                const menu = event.currentTarget.closest("details");
                if (menu) menu.open = false;
                item.run();
              }}>{item.label}</button>)}
          </div>
        </details>)}
    </div>
    <div className="pz-tools" role="group" aria-label="Formatting tools">
      {groups.map((items) => <div className="pz-tool-group" key={items[0].label}>
        {items.map(({ icon: Icon, label, name, run }) =>
          <button key={label} type="button" title={label} aria-label={label}
            aria-pressed={name ? Boolean(activeFormats?.includes(name)) : undefined}
            disabled={!editor} onMouseDown={(event) => event.preventDefault()} onClick={run}>
            <Icon aria-hidden="true" />
          </button>)}
      </div>)}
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
  let node: RichNode;
  try { node = JSON.parse(value); }
  catch { return <p className="pz-plain">{value}</p>; }
  return <div className="pz-rich">{renderNode(node)}</div>;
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
