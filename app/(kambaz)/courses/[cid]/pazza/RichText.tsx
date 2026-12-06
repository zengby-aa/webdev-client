"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import { Table, TableKit, TableView } from "@tiptap/extension-table";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { NodeSelection } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";
import { createElement, useId, useRef, useState, type ReactNode } from "react";
import { FaBold, FaCode, FaItalic, FaListOl, FaListUl, FaParagraph, FaQuoteLeft, FaRedo, FaStrikethrough, FaUnderline, FaUndo } from "react-icons/fa";
import { FiCalendar, FiLink, FiMinus, FiType } from "react-icons/fi";
import type { IconType } from "react-icons";
import { TbColumnInsertLeft, TbColumnInsertRight, TbColumnRemove, TbRowInsertBottom, TbRowInsertTop, TbRowRemove, TbTableOff } from "react-icons/tb";

export const hasText = (value: string): boolean => Boolean(richText(value).trim());

export function editorValue(value: string) {
  if (!value) return "";
  try {
    if (JSON.parse(value)?.type === "doc") return value;
  } catch {}
  return JSON.stringify({ type: "doc", content: value.split(/\r?\n/).map((text) => ({
    type: "paragraph", content: text ? [{ type: "text", text }] : [],
  })) });
}

function tableDimension(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.min(value, 1600) : undefined;
}

class ResizableTableView extends TableView {
  constructor(node: ProseMirrorNode, cellMinWidth: number, view: EditorView) {
    super(node, cellMinWidth, view);
    const width = tableDimension(node.attrs.pazzaWidth);
    const height = tableDimension(node.attrs.pazzaHeight);
    if (width) this.table.style.width = `${width}px`;
    if (height) this.table.style.height = `${height}px`;
    const handle = this.dom.appendChild(this.dom.ownerDocument.createElement("button"));
    handle.type = "button";
    handle.contentEditable = "false";
    handle.className = "pz-table-resize";
    handle.title = "Drag to resize table";
    handle.setAttribute("aria-label", "Resize table with arrow keys");

    const tablePosition = () => {
      const inside = view.state.doc.resolve(view.posAtDOM(this.contentDOM, 0));
      for (let depth = inside.depth; depth > 0; depth--) {
        if (inside.node(depth).type.name === "table") return inside.before(depth);
      }
    };
    const outside = this.dom.appendChild(this.dom.ownerDocument.createElement("button"));
    outside.type = "button";
    outside.contentEditable = "false";
    outside.className = "pz-table-outside";
    outside.title = "Click here, then press Delete to remove the table";
    outside.setAttribute("aria-label", outside.title);
    outside.addEventListener("keydown", (event) => {
      if (event.key !== "Delete" && event.key !== "Backspace") return;
      const pos = tablePosition();
      if (pos === undefined) return;
      const { doc, tr } = view.state;
      const table = doc.nodeAt(pos);
      if (!table) return;
      event.preventDefault();
      if (event.repeat) return;
      view.dispatch(tr.delete(pos, pos + table.nodeSize).scrollIntoView());
      view.focus();
    });

    const resize = (width: number, height: number) => {
      const pos = tablePosition();
      if (pos === undefined) return;
      const { doc, tr } = view.state;
      tr.setNodeMarkup(pos, undefined, {
        ...doc.nodeAt(pos)?.attrs,
        pazzaWidth: Math.round(Math.max(this.table.rows[0]?.cells.length * cellMinWidth || 64, Math.min(1600, width))),
        pazzaHeight: Math.round(Math.max(this.table.rows.length * 24, Math.min(1600, height))),
      });
      view.dispatch(tr);
      view.focus();
    };
    handle.addEventListener("keydown", (event) => {
      const offsets: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
      if (!Object.hasOwn(offsets, event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const [dx, dy] = offsets[event.key];
      resize(this.table.offsetWidth + dx, this.table.offsetHeight + dy);
    });
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      const start = this.table.getBoundingClientRect();
      handle.setPointerCapture(event.pointerId);
      const move = (pointer: PointerEvent) => {
        this.table.style.width = `${Math.max(64, start.width + pointer.clientX - event.clientX)}px`;
        this.table.style.height = `${Math.max(24, start.height + pointer.clientY - event.clientY)}px`;
      };
      const finish = (pointer: PointerEvent) => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("lostpointercapture", cancel);
        resize(start.width + pointer.clientX - event.clientX, start.height + pointer.clientY - event.clientY);
      };
      const cancel = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", finish);
        this.table.style.width = `${start.width}px`;
        this.table.style.height = `${start.height}px`;
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", finish, { once: true });
      handle.addEventListener("lostpointercapture", cancel, { once: true });
    });
  }

  stopEvent(event: Event) {
    return event.target instanceof HTMLElement && event.target.matches(".pz-table-resize, .pz-table-outside");
  }

  update(node: ProseMirrorNode) {
    if (!super.update(node)) return false;
    const width = tableDimension(node.attrs.pazzaWidth);
    if (width) this.table.style.width = `${width}px`;
    return true;
  }
}

const ResizableTable = Table.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      pazzaWidth: { default: null, rendered: false },
      pazzaHeight: { default: null, rendered: false },
    };
  },
}).configure({ allowTableNodeSelection: true, resizable: true, View: ResizableTableView });

function webUrl(value: unknown) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value.trim());
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {}
}

export function RichEditor({ initial, change, autoFocus = false }: { initial: string; change: (value: string) => void; autoFocus?: boolean }) {
  const linkDialog = useRef<HTMLDialogElement>(null);
  const linkLabel = useId();
  const [link, setLink] = useState({ url: "", text: "", error: false });
  const [tableSize, setTableSize] = useState({ rows: 0, cols: 0 });
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false } }),
      TableKit.configure({ table: false }), ResizableTable],
    content: initial ? JSON.parse(editorValue(initial)) : undefined,
    immediatelyRender: false,
    autofocus: autoFocus,
    editorProps: {
      attributes: { "aria-label": "Details", role: "textbox", "aria-multiline": "true" },
      handleKeyDown(view, event) {
        if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
        const { doc, selection, tr } = view.state;
        if (selection instanceof NodeSelection && selection.node.type.name === "table" &&
          (event.key === "Backspace" || event.key === "Delete")) {
          view.dispatch(tr.deleteSelection().scrollIntoView());
          return true;
        }
        const { $from } = selection;
        if (!selection.empty || !$from.parent.isTextblock || !$from.depth) return false;

        const backward = event.key === "Backspace" && $from.parentOffset === 0;
        const forward = event.key === "Delete" && $from.parentOffset === $from.parent.content.size;
        if (!backward && !forward) return false;

        const boundary = backward ? $from.before() : $from.after();
        const adjacent = doc.resolve(boundary);
        const divider = backward ? adjacent.nodeBefore : adjacent.nodeAfter;
        if (divider?.type.name !== "horizontalRule") return false;

        const start = backward ? boundary - divider.nodeSize : boundary;
        view.dispatch(tr.delete(start, start + divider.nodeSize).scrollIntoView());
        return true;
      },
    },
    onUpdate: ({ editor }) => change(editor.isEmpty ? "" : JSON.stringify(editor.getJSON())),
  });
  const activeFormats = useEditorState({
    editor,
    selector: ({ editor }) => ({
      marks: ["bold", "italic", "underline", "bulletList", "orderedList", "blockquote", "codeBlock"]
        .filter((format) => editor?.isActive(format)),
      tableSelected: editor?.state.selection instanceof NodeSelection && editor.state.selection.node.type.name === "table",
      canDeleteTable: editor?.can().deleteTable() ?? false,
      canDeleteRow: editor?.can().deleteRow() ?? false,
      canDeleteColumn: editor?.can().deleteColumn() ?? false,
    }),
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
  const formatMenu = [
    ...format,
    { label: "Strikethrough", icon: FaStrikethrough, run: () => editor?.chain().focus().toggleStrike().run() },
    { label: "Inline code", icon: FaCode, run: () => editor?.chain().focus().toggleCode().run() },
  ];
  const blockFormats = [
    { label: "Paragraph", icon: FaParagraph, run: () => editor?.chain().focus().setParagraph().run() },
    { label: "Blockquote", icon: FaQuoteLeft, run: () => editor?.chain().focus().toggleBlockquote().run() },
  ];
  function saveLink() {
    if (!editor) return;
    const href = webUrl(link.url);
    if (!href) {
      setLink({ ...link, error: true });
      return;
    }
    const { from, to, empty } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to, " ");
    const text = link.text.trim();
    linkDialog.current?.close();
    if (empty || (text && text !== selectedText)) {
      editor.chain().focus().insertContent({ type: "text", text: text || href, marks: [{ type: "link", attrs: { href } }] }).run();
    } else {
      editor.chain().focus().setLink({ href }).run();
    }
  }
  const insertMenu = [
    { label: "Link…", icon: FiLink, run: () => {
      if (!editor) return;
      const { from, to } = editor.state.selection;
      setLink({ url: editor.getAttributes("link").href ?? "", text: editor.state.doc.textBetween(from, to, " "), error: false });
      linkDialog.current?.showModal();
    } },
    insert[2],
  ];
  const tableMenu = [
    { label: "Delete table", icon: FiMinus, disabled: !(activeFormats?.canDeleteTable || activeFormats?.tableSelected),
      run: () => activeFormats?.tableSelected
        ? editor?.chain().deleteSelection().focus().run()
        : editor?.chain().deleteTable().focus().run() },
  ];
  const menuButton = ({ icon: Icon, label, run, disabled }: { label: string; icon?: IconType; run: () => void; disabled?: boolean }) =>
    <button key={label} type="button" disabled={!editor || disabled}
      onMouseDown={(event) => event.preventDefault()} onClick={(event) => {
        const menu = event.currentTarget.closest<HTMLDetailsElement>(".pz-editor-menus > details");
        run();
        if (menu) menu.open = false;
      }}>{Icon && <Icon aria-hidden="true" />}{label}</button>;
  return <div className="pz-editor">
    <div className="pz-editor-menus" role="group" aria-label="Editor menus">
      {[{ label: "Insert", items: insertMenu }, { label: "Format", items: formatMenu }, { label: "Table", items: tableMenu }].map(({ label, items }) =>
        <details key={label} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}>
          <summary>{label}</summary>
          <div className="pz-editor-menu">
            {label === "Table" && <div className="pz-table-picker">
              <div className="pz-table-grid" role="group" aria-label="Table dimensions"
                onMouseLeave={() => setTableSize({ rows: 0, cols: 0 })}>
                {Array.from({ length: 64 }, (_, index) => {
                  const rows = Math.floor(index / 8) + 1;
                  const cols = index % 8 + 1;
                  return <button key={index} type="button" aria-label={`Insert table with ${rows} rows and ${cols} columns`}
                    data-highlighted={rows <= tableSize.rows && cols <= tableSize.cols}
                    tabIndex={index === 0 ? 0 : -1} disabled={!editor || activeFormats?.canDeleteTable || activeFormats?.tableSelected}
                    onMouseEnter={() => setTableSize({ rows, cols })}
                    onFocus={() => setTableSize({ rows, cols })}
                    onKeyDown={(event) => {
                      const offsets: Record<string, number> = { ArrowLeft: cols > 1 ? -1 : 0, ArrowRight: cols < 8 ? 1 : 0,
                        ArrowUp: rows > 1 ? -8 : 0, ArrowDown: rows < 8 ? 8 : 0 };
                      if (!Object.hasOwn(offsets, event.key)) return;
                      event.preventDefault();
                      (event.currentTarget.parentElement?.children[index + offsets[event.key]] as HTMLButtonElement | undefined)?.focus();
                    }}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => {
                      if (!editor?.commands.insertTable({ rows, cols, withHeaderRow: true })) return;
                      const menu = event.currentTarget.closest("details");
                      if (menu) menu.open = false;
                      setTableSize({ rows: 0, cols: 0 });
                      editor.commands.focus();
                    }} />;
                })}
              </div>
              <div className="pz-table-size">{tableSize.rows} × {tableSize.cols}</div>
            </div>}
            {items.map(menuButton)}
            {label === "Insert" && <>
              <details className="pz-editor-submenu">
                <summary>Special character</summary>
                <div className="pz-editor-symbols">
                  {["©", "®", "™", "°", "±", "×", "÷", "→", "∞", "π"].map((symbol) =>
                    menuButton({ label: symbol, run: () => editor?.chain().focus().insertContent(symbol).run() }))}
                </div>
              </details>
              {menuButton({ label: "Date and time", icon: FiCalendar,
                run: () => editor?.chain().focus().insertContent(new Date().toLocaleString()).run() })}
            </>}
            {label === "Format" && <>
              <details className="pz-editor-submenu">
                <summary>Formats</summary>
                {blockFormats.map(menuButton)}
              </details>
              {menuButton({ label: "Clear formatting", icon: FiType,
                run: () => editor?.chain().focus().unsetAllMarks().clearNodes().run() })}
            </>}
          </div>
        </details>)}
    </div>
    <div className="pz-tools" role="group" aria-label="Formatting tools">
      {groups.map((items) => <div className="pz-tool-group" key={items[0].label}>
        {items.map(({ icon: Icon, label, name, run }) =>
          <button key={label} type="button" title={label} aria-label={label}
            aria-pressed={name ? Boolean(activeFormats?.marks.includes(name)) : undefined}
            disabled={!editor} onMouseDown={(event) => event.preventDefault()} onClick={run}>
            <Icon aria-hidden="true" />
          </button>)}
      </div>)}
    </div>
    {editor && <BubbleMenu editor={editor} pluginKey="pazzaTableActions" updateDelay={0}
      shouldShow={({ editor, view, element }) =>
        (view.hasFocus() || element.contains(element.ownerDocument.activeElement)) &&
        (editor.can().deleteTable() || (editor.state.selection instanceof NodeSelection && editor.state.selection.node.type.name === "table"))}
      options={{ placement: "bottom-start", offset: 8, flip: true, shift: { padding: 8 } }}
      className="pz-table-actions" role="group" aria-label="Edit selected table">
      {[
        { ...tableMenu[0], icon: TbTableOff },
        { label: "Insert row above", icon: TbRowInsertTop, run: () => editor.chain().addRowBefore().focus().run() },
        { label: "Insert row below", icon: TbRowInsertBottom, run: () => editor.chain().addRowAfter().focus().run() },
        { label: "Delete row", icon: TbRowRemove, disabled: !activeFormats?.canDeleteRow, run: () => editor.chain().deleteRow().focus().run() },
        { label: "Insert column left", icon: TbColumnInsertLeft, run: () => editor.chain().addColumnBefore().focus().run() },
        { label: "Insert column right", icon: TbColumnInsertRight, run: () => editor.chain().addColumnAfter().focus().run() },
        { label: "Delete column", icon: TbColumnRemove, disabled: !activeFormats?.canDeleteColumn, run: () => editor.chain().deleteColumn().focus().run() },
      ].map(({ label, icon: Icon, run, disabled }: { label: string; icon: IconType; run: () => void; disabled?: boolean }) =>
        <button type="button" key={label} title={label} aria-label={label}
          disabled={disabled || (activeFormats?.tableSelected && label !== "Delete table")}
          onMouseDown={(event) => event.preventDefault()} onClick={run}><Icon aria-hidden="true" /></button>)}
    </BubbleMenu>}
    <EditorContent editor={editor} />
    <dialog className="pz-link-dialog" ref={linkDialog} aria-labelledby={linkLabel} onKeyDown={(event) => {
      if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
        event.preventDefault();
        saveLink();
      }
    }}>
      <h3 id={linkLabel}>Insert link</h3>
      <label>URL<input type="url" value={link.url} onChange={(event) => setLink({ ...link, url: event.target.value, error: false })} /></label>
      <label>Text to display<input value={link.text} onChange={(event) => setLink({ ...link, text: event.target.value })} /></label>
      {link.error && <p role="alert">Enter a valid http or https URL.</p>}
      <div className="pz-line">
        <button type="button" onClick={() => linkDialog.current?.close()}>Cancel</button>
        <button type="button" className="pz-primary" onClick={saveLink}>Insert</button>
      </div>
    </dialog>
  </div>;
}

type RichNode = { type: string; text?: string; content?: RichNode[]; marks?: { type: string; attrs?: { href?: string } }[]; attrs?: { level?: number; colwidth?: number[]; pazzaWidth?: number; pazzaHeight?: number } };
const tags: Record<string, string> = { paragraph: "p", bulletList: "ul", orderedList: "ol", listItem: "li", blockquote: "blockquote", codeBlock: "pre", hardBreak: "br", horizontalRule: "hr", tableRow: "tr", tableCell: "td", tableHeader: "th" };
const marks: Record<string, string> = { bold: "strong", italic: "em", strike: "s", code: "code", underline: "u" };
function renderNode(node: RichNode, key = 0): ReactNode {
  if (!node || typeof node !== "object") return null;
  if (node.type === "text") {
    return <span key={key}>{(Array.isArray(node.marks) ? node.marks : []).reduce<ReactNode>((child, mark) => {
      if (mark?.type === "link") {
        const href = webUrl(mark.attrs?.href);
        return href ? <a href={href} target="_blank" rel="noreferrer">{child}</a> : child;
      }
      return Object.hasOwn(marks, mark?.type) ? createElement(marks[mark.type], null, child) : child;
    },
    typeof node.text === "string" ? node.text : "")}</span>;
  }
  if (node.type === "table") return <div className="pz-table-wrap" key={key}>
    <table style={{ width: tableDimension(node.attrs?.pazzaWidth), height: tableDimension(node.attrs?.pazzaHeight) }}>
      <tbody>{Array.isArray(node.content) ? node.content.map(renderNode) : null}</tbody>
    </table>
  </div>;
  const tag = node.type === "heading" ? (node.attrs?.level === 3 ? "h3" : "h2") :
    Object.hasOwn(tags, node.type) ? tags[node.type] : "div";
  if (tag === "br" || tag === "hr") return createElement(tag, { key });
  const width = (tag === "td" || tag === "th") && Array.isArray(node.attrs?.colwidth)
    ? node.attrs.colwidth.filter((size) => Number.isFinite(size) && size > 0).reduce((total, size) => total + size, 0)
    : 0;
  return createElement(tag, { key, style: width ? { minWidth: width } : undefined },
    Array.isArray(node.content) ? node.content.map(renderNode) : null);
}

export function RichContent({ value }: { value: string }) {
  let node: RichNode;
  try { node = JSON.parse(value); }
  catch { return <p className="pz-plain">{value}</p>; }
  if (node?.type !== "doc") return <p className="pz-plain">{value}</p>;
  return <div className="pz-rich">{renderNode(node)}</div>;
}

export function richText(value: string): string {
  function plain(node: RichNode): string {
    if (!node || typeof node !== "object") return "";
    if (typeof node.text === "string") return node.text;
    if (!Array.isArray(node.content)) return "";
    return node.content.map(plain).join(node.type === "paragraph" ? "" : " ");
  }
  try {
    const node = JSON.parse(value);
    return node?.type === "doc" ? plain(node) : value;
  }
  catch { return value; }
}
