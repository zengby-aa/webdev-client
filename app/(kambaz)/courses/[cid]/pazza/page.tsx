"use client";

import Link from "next/link";
import { FiArrowLeft, FiCheck, FiChevronDown, FiEdit2, FiFileText, FiHelpCircle, FiLink2, FiMenu, FiMessageCircle, FiMoreVertical, FiSearch, FiThumbsUp } from "react-icons/fi";
import SignInForm from "../../../account/SignInForm";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { RichContent, RichEditor, editorValue, hasText, richText } from "./RichText";
import { postGroup, postGroupLabel } from "./postGroup";
import "./pazza.css";

type Member = { id: string; name: string; instructor: boolean };
type Folder = { id: string; name: string };
type Reply = { id: string; parent: string; kind: string; author: string; name: string; instructor: boolean; body: string; date: string; resolved: boolean; likes?: number; liked?: boolean };
type Post = { id: string; author: string; name: string; instructor: boolean; title: string; body: string; type: string; audience: string[]; folders: string[]; date: string; views: number; unread: boolean; pinned?: boolean; updatedAt?: string; following?: boolean; replies: Reply[] };
type Board = { user: Member; course: string; members: Member[]; folders: Folder[]; posts: Post[] };
type Send = (command: Record<string, unknown>) => Promise<Board | null>;
const feedFilters = ["Unread", "Updated", "Unresolved", "Following"] as const;
const manageTabs = ["General Settings", "Customize Q&A", "Manage Folders", "Manage Enrollment",
  "Create Groups", "Customize Course Page", "Pazza Network Settings"] as const;
type FeedFilter = (typeof feedFilters)[number];

function highlightMatch(value: string, term: string) {
  if (!term) return value;
  const start = value.toLowerCase().indexOf(term);
  if (start < 0) return value;
  const end = start + term.length;
  return <>{value.slice(0, start)}<mark className="pz-search-hit">{value.slice(start, end)}</mark>{value.slice(end)}</>;
}

function searchPost(post: Post, term: string) {
  const body = richText(post.body);
  if (!term) return { post, preview: body };
  const context = [body, ...post.replies.map((reply) => richText(reply.body))].find((line) =>
    line.toLowerCase().includes(term));
  if (context === undefined && !post.title.toLowerCase().includes(term)) return null;
  if (context === undefined) return { post, preview: body };
  const offset = Math.max(0, context.toLowerCase().indexOf(term) - 24);
  return { post, preview: (offset > 0 ? "…" : "") + context.slice(offset) };
}

const stamp = (date: string) => new Date(date).toLocaleString();
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
const unresolvedCount = (post: Post) => post.replies.filter((reply) => reply.kind === "discussion" && !reply.resolved).length;
const toggle = (ids: string[], id: string) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id];

export default function PazzaPage() {
  const { cid } = useParams<{ cid: string }>();
  const [loginCount, setLoginCount] = useState(0);
  return <Pazza key={cid + ":" + loginCount} cid={cid} onSignedIn={() => setLoginCount((count) => count + 1)} />;
}

function Pazza({ cid, onSignedIn }: { cid: string; onSignedIn: () => void }) {
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [board, setBoard] = useState<Board>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [folder, setFolder] = useState("");
  const [query, setQuery] = useState("");
  const [feedFilter, setFeedFilter] = useState<FeedFilter | "">("");
  const [selected, setSelected] = useState("");
  const [mode, setMode] = useState("view");
  const [sidebar, setSidebar] = useState(true);
  const workspace = useRef<HTMLElement>(null);
  const hasBoard = Boolean(board);
  const url = '/express-api/courses/' + encodeURIComponent(cid) + '/pazza';
  const selectionKey = board ? `pazza-selection:${cid}:${board.user.id}` : "";

  useEffect(() => {
    const element = workspace.current;
    if (!hasBoard || !element) return;
    const resize = () => {
      const top = element.getBoundingClientRect().top + window.scrollY;
      element.style.setProperty("--pz-workspace-top", `${Math.max(0, top)}px`);
    };
    resize();
    const observer = new ResizeObserver(resize);
    const courseHeading = element.closest("#wd-courses")?.querySelector(":scope > h2");
    if (courseHeading) observer.observe(courseHeading);
    window.addEventListener("resize", resize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [hasBoard]);

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal }).then(async (response) => {
      if (response.status === 401) {
        setNeedsSignIn(true);
        return;
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      const data: Board = result;
      try {
        const saved = JSON.parse(localStorage.getItem(`pazza-selection:${cid}:${data.user.id}`) ?? "{}");
        if (data.folders.some((item) => item.id === saved.folder)) setFolder(saved.folder);
        const selectedPost = data.posts.find((item) => item.id === saved.post);
        if (selectedPost) setSelected(selectedPost.id);
      } catch {
        // The board can still be used when browser storage is unavailable.
      }
      setBoard(data);
      const replyAnchor = window.location.hash.slice(1);
      if (replyAnchor.startsWith("reply-")) {
        const linkedPost = data.posts.find((item) => item.replies.some((reply) => "reply-" + reply.id === replyAnchor));
        if (linkedPost) setSelected(linkedPost.id);
      }
    }).catch((failure: Error) => {
      if (!controller.signal.aborted) setError(failure.message || "Could not load Pazza.");
    });
    return () => controller.abort();
  }, [cid, url]);

  useEffect(() => {
    if (!selectionKey) return;
    try {
      localStorage.setItem(selectionKey, JSON.stringify({ folder, post: selected }));
    } catch {
      // Selections still work for the current visit.
    }
  }, [folder, selected, selectionKey]);

  const instructor = board?.user.instructor;
  useEffect(() => {
    if (instructor === undefined) return;
    const syncManageView = () => {
      const hash = window.location.hash;
      if (hash === "#manage-class" || hash === "#manage-folders") {
        if (instructor) setMode(hash === "#manage-folders" ? "folders" : "manage");
        else window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      } else {
        setMode((current) => current === "manage" || current === "folders" ? "view" : current);
      }
    };
    window.addEventListener("hashchange", syncManageView);
    syncManageView();
    return () => window.removeEventListener("hashchange", syncManageView);
  }, [instructor]);

  function navigate(view: string) {
    const url = new URL(window.location.href);
    url.hash = view === "manage" ? "manage-class" : view === "folders" ? "manage-folders" : "";
    window.history.replaceState(window.history.state, "", url);
    setMode(view);
  }

  const send: Send = async (command) => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(command),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setBoard(data);
      return data;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save changes.");
      return null;
    } finally { setBusy(false); }
  };

  if (needsSignIn) return <section className="pz">
    <header className="pz-header"><h1>Pazza</h1></header>
    <details className="pz-signin">
      <summary>Sign in</summary>
      <SignInForm onSignedIn={onSignedIn} />
    </details>
  </section>;
  if (!board) return <section className="pz"><h1>Pazza</h1><p role={error ? "alert" : "status"}>{error || "Loading course discussions…"}</p></section>;
  const post = board.posts.find((item) => item.id === selected);
  const activeFolder = board.folders.find((item) => item.id === folder);
  const discussions = post?.replies.filter((item) => item.kind === "discussion") ?? [];
  const term = query.trim().toLowerCase();
  const matchesFeed = (item: Post) => {
    switch (feedFilter) {
      case "Unread": return item.unread;
      case "Updated": return Boolean(item.updatedAt) || item.replies.length > 0;
      case "Unresolved": return (
        (item.type === "question" && !item.replies.some((reply) => reply.kind === "answer")) ||
        unresolvedCount(item) > 0
      );
      case "Following": return item.following;
      default: return true;
    }
  };
  const filtered = board.posts
    .filter((item) => matchesFeed(item) && (!folder || item.folders.includes(folder)))
    .map((item) => searchPost(item, term))
    .filter((match) => match !== null);
  const groups = Map.groupBy(filtered, ({ post }) => post.pinned ? "Pinned" : postGroup(post.date));
  const pinned = groups.get("Pinned");
  groups.delete("Pinned");
  const postGroups = pinned ? [["Pinned", pinned] as const, ...groups] : [...groups];
  const answers = board.posts.flatMap((item) => item.replies.filter((reply) => reply.kind === "answer"));
  const stats = [
    ["Unread posts", board.posts.filter((item) => item.unread).length],
    ["Unanswered questions", board.posts.filter((item) => item.type === "question" && !item.replies.some((reply) => reply.kind === "answer")).length],
    ["Total posts", board.posts.length],
    ["Instructor responses", answers.filter((reply) => reply.instructor).length],
    ["Student responses", answers.filter((reply) => !reply.instructor).length],
    ["Enrolled students", board.members.filter((member) => !member.instructor).length],
  ] as const;
  const canEdit = (author: string) => board.user.instructor || board.user.id === author;
  const manage = (mode === "manage" || mode === "folders") && board.user.instructor;
  const resources = mode === "resources";
  const statistics = mode === "statistics";
  const discussion = !manage && !resources && !statistics;

  function openPost(item: Post) {
    setSelected(item.id);
    setMode("view");
    if (item.unread) void send({ action: "post:view", id: item.id });
  }

  return <section className="pz pz-workspace" ref={workspace} aria-busy={busy}>
    <div className="pz-sticky">
      <header className="pz-header">
        <div className="pz-header-identity">
          <h1>Pazza</h1>
          <span className="pz-course">{board.course}</span>
        </div>
        <nav aria-label="Pazza views">
          <button aria-pressed={discussion} onClick={() => { navigate("view"); setSelected(""); }}>Q&amp;A</button>
          <button aria-pressed={resources} onClick={() => navigate("resources")}>Resources</button>
          <button aria-pressed={statistics} onClick={() => navigate("statistics")}>Statistics</button>
          {board.user.instructor && <button aria-pressed={manage} onClick={() => navigate("manage")}>Manage Class</button>}
        </nav>
        <span className="pz-user"><span className="pz-avatar" aria-hidden="true">{initials(board.user.name)}</span>{board.user.name}</span>
      </header>
      {manage && <nav className="pz-folders" aria-label="Manage Class views">
        {manageTabs.map((tab) => <button type="button" key={tab} disabled={tab !== "Manage Folders"}
          aria-pressed={tab === "Manage Folders" && mode === "folders"}
          onClick={() => navigate("folders")}>{tab}</button>)}
      </nav>}
      {discussion && <div className="pz-folders" aria-label="Filter by folder">
        <button aria-pressed={!folder} onClick={() => setFolder("")}>All folders</button>
        {board.folders.map((item) => <button key={item.id} aria-pressed={folder === item.id} onClick={() => setFolder(item.id)}>{item.name}</button>)}
      </div>}
    </div>
    {error && <p className="pz-error" role="alert">{error}</p>}
    {manage ? (mode === "folders" ? <ManageFolders folders={board.folders} send={async (command) => {
      const data = await send(command);
      if (data && folder && !data.folders.some((item) => item.id === folder)) setFolder("");
      return data;
    }} busy={busy} /> : <section className="pz-panel"><h2>Manage Class</h2></section>) : resources ? (
      <section className="pz-panel">
        <h2>Resources</h2>
        <ul className="pz-resource-links">
          <li><Link href={"/courses/" + encodeURIComponent(cid) + "/modules"}>Course Modules</Link></li>
          <li><Link href={"/courses/" + encodeURIComponent(cid) + "/assignments"}>Course Assignments</Link></li>
        </ul>
      </section>
    ) : statistics ? (
      <section className="pz-panel">
        <h2>Statistics</h2>
        <dl className="pz-stats">{stats.map(([label, count]) => <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
      </section>
    ) : <>
      <div className={sidebar ? "pz-layout" : "pz-layout pz-wide"}>
        <aside className="pz-feed" aria-label="Post list">
          <div className="pz-toolbar">
            <button className="pz-toggle" type="button" aria-expanded={sidebar} aria-controls="pazza-posts"
              aria-label={sidebar ? "Hide posts" : "Show posts"} title={sidebar ? "Hide posts" : "Show posts"}
              onClick={() => setSidebar(!sidebar)}>{sidebar ? "◀" : "▶"}</button>
            {sidebar && <div className="pz-feed-filters" role="group" aria-label="Filter posts">
              {feedFilters.map((filter) => <button key={filter} type="button" aria-pressed={feedFilter === filter}
                onClick={() => setFeedFilter(feedFilter === filter ? "" : filter)}>{filter}</button>)}
            </div>}
          </div>
          <div className="pz-list" id="pazza-posts" hidden={!sidebar}>
            <div className="pz-compose">
              <button className="pz-primary" onClick={() => setMode("new")}>New Post</button>
              <label className="pz-feed-search">
                <span className="sr-only">Search posts</span>
                <input type="search" placeholder="Search posts" value={query} onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.nativeEvent.isComposing && term && filtered.length === 1 && !busy) {
                      event.preventDefault();
                      openPost(filtered[0].post);
                    }
                  }} />
                <FiSearch aria-hidden="true" />
              </label>
            </div>
            <div className="pz-post-rows">
              {activeFolder && <div className="pz-folder-filter-status">
                <button type="button" aria-label={`Clear folder filter: ${activeFolder.name}`}
                  onClick={() => setFolder("")}>{activeFolder.name} <span aria-hidden="true">×</span></button>
              </div>}
              {term ? <p className="pz-search-results" role="status">
                {filtered.length === 1 ? "1 matching post · Enter to open" : filtered.length + " matching posts"}
                {(folder || feedFilter) && " · Current filters applied"}
              </p> : !filtered.length && <p>No matching posts.</p>}
              {postGroups.map(([day, items]) => <details className="pz-post-group" key={day} open
                ref={(element) => {
                  if (element && mode === "view" && items.some(({ post }) => post.id === selected)) element.open = true;
                }}>
                <summary>{postGroupLabel(day)}</summary>
                {items.map(({ post: item, preview }) => {
                  const unresolved = unresolvedCount(item);
                  const answers = item.type === "question" ? item.replies.filter((reply) => reply.kind === "answer") : [];
                  const studentAnswered = answers.some((reply) => !reply.instructor);
                  const instructorAnswered = answers.some((reply) => reply.instructor);
                  return <button className="pz-item" aria-pressed={item.id === selected && mode === "view"} key={item.id} disabled={busy} onClick={() => openPost(item)}>
                  <span className="pz-item-heading">
                    <span className="pz-item-title">
                      {item.unread && <span className="pz-unread"><span className="sr-only">Unread</span></span>}
                      <span className={item.instructor ? "pz-role pz-role-instructor" : "pz-role"} title={item.instructor ? "Instructor" : "Student"}>{item.instructor ? "Instructor" : "Student"}</span>
                      <strong title={item.title}>{highlightMatch(item.title, term)}</strong>
                    </span>
                    <time dateTime={item.date} title={stamp(item.date)}>{day === "Today" || day === "Yesterday"
                      ? new Date(item.date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
                      : day.startsWith("Week ")
                        ? new Date(item.date).toLocaleDateString("en-US", { month: "numeric", day: "numeric", year: "2-digit" })
                        : new Date(item.date).toLocaleDateString([], day === "Pinned" ? { month: "short", day: "numeric" } : { weekday: "short" })}</time>
                  </span>
                  <span className="pz-snippet">{highlightMatch(preview, term)}</span>
                  {(studentAnswered || instructorAnswered) && <span className="pz-list-answer-badges">
                    {studentAnswered && <span className="pz-answer-badge" title="Student answer">
                      <span aria-hidden="true">S</span><span className="sr-only">Student answer</span>
                    </span>}
                    {instructorAnswered && <span className="pz-answer-badge pz-list-instructor-badge" title="Instructor or TA answer">
                      <span aria-hidden="true">I</span><span className="sr-only">Instructor or TA answer</span>
                    </span>}
                  </span>}
                  {unresolved > 0 && <span className="pz-unresolved-count">
                    {unresolved} unresolved {unresolved === 1 ? "follow-up" : "follow-ups"}
                  </span>}
                </button>;
                })}
              </details>)}
            </div>
          </div>
        </aside>
        <div className="pz-reading" key={mode + ":" + selected}>
          <div className="pz-panel">
          {mode === "new" || (mode === "edit" && post) ? <PostForm key={mode + selected} board={board} post={mode === "edit" ? post : undefined} busy={busy}
            manage={() => navigate("folders")} close={() => { if (mode === "new") setSelected(""); setMode("view"); }}
            save={async (fields) => {
              const data = await send({ ...fields, action: mode === "edit" ? "post:edit" : "post:add", id: selected });
              if (data) {
                if (mode === "new") { setSelected(data.posts[0]?.id ?? ""); setFolder(""); setQuery(""); setFeedFilter(""); setSidebar(true); }
                setMode("view");
              }
            }} /> : post ? <article className="pz-post-detail" key={post.id}>
              <div className="pz-line pz-post-meta-bar">
                <button type="button" className="pz-close-post" aria-label="Close post" title="Close post"
                  onClick={() => { setSelected(""); setSidebar(true); }}><FiArrowLeft aria-hidden="true" /></button>
                <span className="pz-type">
                  {post.type === "question" ? <FiHelpCircle aria-hidden="true" /> : <FiFileText aria-hidden="true" />}
                  {post.type}
                </span>
                {post.audience.length > 0 && <span>Private post</span>}
                {post.pinned && <span>Pinned</span>}
                <span className="pz-post-views">{post.views} {post.views === 1 ? "view" : "views"}</span>
                {canEdit(post.author) && <EditActions label="Post actions" showText busy={busy}
                  onEdit={() => setMode("edit")} onDelete={async () => {
                    if (window.confirm("Delete this post and its replies?") && await send({ action: "post:delete", id: post.id })) setSelected("");
                  }} />}
              </div>
              <h2 className="pz-post-title">{post.title}</h2>
              <p className="pz-meta pz-post-byline">
                Posted by <strong>{post.name}</strong> · <time dateTime={post.date}>{stamp(post.date)}</time>
              </p>
              <RichContent value={post.body} />
              <ul className="pz-post-folders" aria-label="Post folders">
                {board.folders.filter((item) => post.folders.includes(item.id)).map((item) =>
                  <li key={item.id}><button type="button" aria-pressed={folder === item.id}
                    aria-label={`Filter posts by folder: ${item.name}`}
                    onClick={() => {
                      setFolder(item.id);
                      setQuery("");
                      setFeedFilter("");
                      setSidebar(true);
                    }}>{item.name}</button></li>)}
              </ul>
              <div className="pz-line pz-actions">
              {canEdit(post.author) &&
                <button type="button" className="pz-post-edit" disabled={busy} onClick={() => setMode("edit")}>
                  <FiEdit2 aria-hidden="true" /> Edit
                </button>
              }
              <button type="button" disabled={busy} aria-pressed={Boolean(post.following)}
                onClick={() => void send({ action: "post:follow", id: post.id, following: !post.following })}>
                {post.following ? "Unfollow post" : "Follow post"}
              </button>
              {board.user.instructor && <button type="button" disabled={busy} onClick={() => void send({ action: "post:pin", id: post.id, pinned: !post.pinned })}>
                {post.pinned ? "Unpin post" : "Pin post"}
              </button>}
              </div>
              {post.type === "question" && [false, true].map((instructor) => {
                const matching = post.replies.filter((item) => item.kind === "answer" && item.instructor === instructor);
                const canAnswer = board.user.instructor === instructor;
                if (!matching.length && !canAnswer) return null;
                return <section className={`pz-section pz-reply-section ${instructor ? "pz-instructor-answer" : "pz-student-answer"}`} key={String(instructor)}>
                  <h3 className="pz-line"><span className="pz-answer-badge" aria-hidden="true">{instructor ? "I" : "S"}</span>
                    {instructor ? "Instructor’s Answers" : "Student’s Answers"}
                  </h3>
                  {matching.map((item) => <ReplyEntry key={item.id} item={item} post={post}
                    canEdit={instructor ? () => board.user.instructor : canEdit} send={send} busy={busy} />)}
                  {!matching.length && <ResponseComposer
                    label={instructor ? "Write an instructor answer" : "Write a student answer"}
                    prompt={instructor ? "Start the instructors’ answer" : "Start the students’ answer"}
                    busy={busy} save={async (body) => !!await send({ action: "reply:add", id: post.id, kind: "answer", body })} />}
                </section>;
              })}
              <section className="pz-section pz-reply-section pz-followup-section">
                <h3 className="pz-line"><FiMessageCircle aria-hidden="true" />
                  {discussions.length} Follow-up {discussions.length === 1 ? "Discussion" : "Discussions"}
                </h3>
                {discussions.map((item) =>
                  <ReplyEntry key={item.id} item={item} post={post} canEdit={canEdit} send={send} busy={busy} />)}
                <ResponseComposer label="New follow-up discussion" prompt="Compose a new follow-up discussion"
                  busy={busy} save={async (body) => !!await send({ action: "reply:add", id: post.id, kind: "discussion", body })} />
              </section>
            </article> : <>
              <h2>Class at a Glance</h2>
              <div className="pz-glance">
                <dl className="pz-status-stats">{stats.slice(0, 2).map(([label, count]) =>
                  <div key={label}><dt>{count === 0 ? <> <FiCheck aria-hidden="true" /> No {label.toLowerCase()}</> : label}</dt>
                    {count > 0 && <dd>{count}</dd>}</div>)}</dl>
                <dl className="pz-stats">{stats.slice(2).map(([label, count]) =>
                  <div key={label}><dt>{label}</dt><dd>{count}</dd></div>)}</dl>
              </div>
            </>}
          </div>
        </div>
      </div>
    </>}
  </section>;
}

function PostForm({ board, post, busy, close, manage, save }: {
  board: Board; post?: Post; busy: boolean; close: () => void; manage: () => void; save: (fields: Record<string, unknown>) => Promise<void>;
}) {
  const [type, setType] = useState(post?.type ?? "question");
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [folders, setFolders] = useState(post?.folders ?? []);
  const [audience, setAudience] = useState(post?.audience.length ? post.audience : ["@instructors"]);
  const [privatePost, setPrivatePost] = useState(Boolean(post?.audience.length));
  const [submitted, setSubmitted] = useState(false);
  const [recipientQuery, setRecipientQuery] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const recipients = [{ id: "@instructors", name: "All Instructors", instructor: true },
    ...board.members.toSorted((a, b) => Number(b.instructor) - Number(a.instructor))];
  const matches = recipients.filter((person) => !audience.includes(person.id) &&
    person.name.toLowerCase().includes(recipientQuery.trim().toLowerCase()));
  const summaryInvalid = submitted && !title.trim();
  const detailsInvalid = submitted && !hasText(body);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (!title.trim() || !hasText(body) || !folders.length || (privatePost && !audience.length)) return;
    await save({ title, body, folders, audience: privatePost ? audience : [], private: privatePost, type });
  }
  const postType = <div className="pz-post-field" role="group" aria-labelledby="pz-post-type">
      <span id="pz-post-type" className="pz-field-label">Post Type</span>
      <div className="pz-type-options">
        <label><input type="radio" name="post-type" checked={type === "question"} onChange={() => setType("question")} />
          <span>Question<small>Ask for an answer</small></span>
        </label>
        <label><input type="radio" name="post-type" checked={type === "note"} onChange={() => setType("note")} />
          <span>Note<small>Share information</small></span>
        </label>
        {!post && <label>
          <input type="radio" name="post-type" disabled />
          <span>Poll / In-Class Response<small>Unavailable</small></span>
        </label>}
      </div>
    </div>;
  const postAudience = <div className="pz-post-field" role="group" aria-labelledby="pz-post-audience">
      <span id="pz-post-audience" className="pz-field-label">Post To*</span>
      <div className="pz-post-value">
        <div className="pz-options">
          <label><input type="radio" name="post-audience" checked={!privatePost} onChange={() => setPrivatePost(false)} /> Entire Class</label>
          <label><input type="radio" name="post-audience" checked={privatePost} onChange={() => setPrivatePost(true)} /> Individual Students/Instructors</label>
        </div>
        {privatePost && <div className="pz-recipients">
          <div className="pz-recipient-row">
            <div className="pz-recipient-picker"
              onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPickerOpen(false); }}
              onKeyDown={(event) => { if (event.key === "Escape") setPickerOpen(false); }}>
              <div className="pz-recipient-input">
                <label className="sr-only" htmlFor="pz-recipient-search">Search recipients</label>
                <input id="pz-recipient-search" type="search" placeholder="Enter one or more names…" value={recipientQuery}
                  onFocus={() => setPickerOpen(true)} onClick={() => setPickerOpen(true)}
                  onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); setPickerOpen(true); } }}
                  onChange={(event) => { setRecipientQuery(event.target.value); setPickerOpen(true); }} />
                <button type="button" aria-label="Toggle recipients" aria-expanded={pickerOpen}
                  aria-controls="pz-recipient-results" onClick={() => setPickerOpen(!pickerOpen)}>⌄</button>
              </div>
              <div id="pz-recipient-results" className="pz-recipient-results" role="group" aria-label="Course recipients" hidden={!pickerOpen}>
                {matches.map((person) => <button type="button" key={person.id} onClick={() => {
                  setAudience((selected) => [...selected, person.id]);
                  setRecipientQuery("");
                  setPickerOpen(false);
                }}>
                  <span className="pz-recipient-avatar" aria-hidden="true">
                    {person.name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase()}
                  </span>
                  <span className="pz-recipient-name">{person.name}</span>
                  {person.id !== "@instructors" && <small>{person.instructor ? "Instructor / TA" : "Student"}</small>}
                </button>)}
                {!matches.length && <p role="status">No matching recipients.</p>}
              </div>
            </div>
            <small className="pz-recipient-hint">Select “All Instructors” to include all instructors.</small>
          </div>
          {audience.length > 0 && <ul className="pz-options pz-recipient-tags" aria-label="Selected recipients">
            {audience.map((id) => {
              const name = recipients.find((person) => person.id === id)?.name ?? "Former course member";
              return <li key={id}><button type="button" aria-label={"Remove " + name} onClick={() => setAudience(toggle(audience, id))}>{name} ×</button></li>;
            })}
          </ul>}
          {submitted && !audience.length && <p role="alert">Select at least one recipient.</p>}
        </div>}
      </div>
    </div>;
  const postFolders = <div className="pz-post-field" role="group" aria-labelledby="pz-post-folders">
      <span id="pz-post-folders" className="pz-field-label">Select Folder(s)*</span>
      <div className="pz-post-value">
        <div className="pz-options pz-folder-tags">{board.folders.map((item) => <button key={item.id} type="button"
          aria-pressed={folders.includes(item.id)} onClick={() => setFolders(toggle(folders, item.id))}>{item.name}</button>)}</div>
        {board.user.instructor && <button type="button" onClick={manage}>Manage folders</button>}
        {submitted && !folders.length && <p role="alert">Select at least one folder.</p>}
      </div>
    </div>;
  const postContent = <>
    <div className="pz-post-field">
      <label className="pz-field-label" htmlFor="pz-post-summary">Summary*</label>
      <div className="pz-post-value">
        <input id="pz-post-summary" maxLength={100} value={title} aria-required="true" aria-invalid={summaryInvalid}
          aria-describedby={summaryInvalid ? "pz-summary-error" : undefined}
          placeholder="Summarize your post in 100 characters or fewer" onChange={(event) => setTitle(event.target.value)} />
        {summaryInvalid && <p id="pz-summary-error" role="alert">Enter a summary.</p>}
      </div>
    </div>
    <div className="pz-post-field" role="group" aria-labelledby="pz-post-details">
      <span id="pz-post-details" className="pz-field-label">Details*</span>
      <div className="pz-post-value">
        <RichEditor initial={post?.body ?? ""} change={setBody} />
        {detailsInvalid && <p role="alert">Enter details for your post.</p>}
      </div>
    </div>
  </>;
  return <form className={post ? "pz-form pz-post-form pz-edit-post" : "pz-form pz-post-form"} onSubmit={submit}>
    <h2>{post ? "Edit Post" : "New Post"}</h2>
    {post ? <>{postContent}{postFolders}{postType}{postAudience}</> : <>{postType}{postAudience}{postFolders}{postContent}</>}
    <div className="pz-post-field">
      <div className="pz-line pz-post-buttons">
        <button className="pz-primary" disabled={busy}>{post ? "Save Changes" : type === "note" ? "Post My Note" : "Post My Question"}</button>
        <button type="button" onClick={close}>Cancel</button>
      </div>
    </div>
  </form>;
}

function ResponseComposer({ label, prompt, busy, save }: {
  label: string; prompt: string; busy: boolean; save: (body: string) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);
  return open
    ? <ResponseForm label={label} autoFocus busy={busy} cancel={() => setOpen(false)} save={async (body) => {
      if (!await save(body)) return false;
      setOpen(false);
      return true;
    }} />
    : <button type="button" className="pz-response-launch" disabled={busy} onClick={() => setOpen(true)}>{prompt}</button>;
}

function ResponseForm({ label, initial = "", busy, save, cancel, autoFocus = false }: {
  label: string; initial?: string; busy: boolean; save: (body: string) => Promise<boolean>; cancel?: () => void; autoFocus?: boolean;
}) {
  const [body, setBody] = useState(() => editorValue(initial));
  const [version, setVersion] = useState(0);
  return <form className="pz-response" onSubmit={async (event) => {
    event.preventDefault();
    if (busy || !hasText(body) || body.length > 24000) return;
    if (await save(body) && !cancel) { setBody(""); setVersion(version + 1); }
  }}>
    <fieldset><legend>{label}</legend><RichEditor key={version} initial={version ? "" : initial} change={setBody} autoFocus={autoFocus} /></fieldset>
    {body.length > 24000 && <p role="alert">This response is too long. Shorten it before posting.</p>}
    <div className="pz-line">
      <button className="pz-primary" disabled={busy || !hasText(body) || body.length > 24000}>{initial ? "Save" : "Post"}</button>
      {cancel && <button type="button" disabled={busy} onClick={cancel}>Cancel</button>}
    </div>
  </form>;
}

function EditActions({ label, showText = false, busy, onEdit, onDelete }: {
  label: string; showText?: boolean; busy: boolean; onEdit: () => void; onDelete: () => void | Promise<void>;
}) {
  return <details className="pz-reply-menu" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
  }}>
    <summary className={showText ? "pz-actions-trigger" : undefined} aria-label={label} title={label}>
      {showText ? <>Actions <FiChevronDown aria-hidden="true" /></> : <FiMoreVertical aria-hidden="true" />}
    </summary>
    <div>
      <button type="button" disabled={busy} onClick={(event) => {
        const menu = event.currentTarget.closest("details");
        if (menu) menu.open = false;
        onEdit();
      }}>Edit</button>
      <button type="button" disabled={busy} onClick={(event) => {
        const menu = event.currentTarget.closest("details");
        if (menu) menu.open = false;
        void onDelete();
      }}>Delete</button>
    </div>
  </details>;
}

function ReplyEntry({ item, post, send, canEdit, busy, depth = 0 }: {
  item: Reply; post: Post; send: Send; canEdit: (author: string) => boolean; busy: boolean; depth?: number;
}) {
  const [edit, setEdit] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const anchor = "reply-" + item.id;
  useEffect(() => {
    if (window.location.hash === "#" + anchor) document.getElementById(anchor)?.scrollIntoView({ block: "center" });
  }, [anchor]);
  const mutate = (action: string, fields = {}) => send({ ...fields, action, id: post.id, replyId: item.id });
  const startEdit = () => setEdit(true);
  const isAnswer = item.kind === "answer";
  const author = <div className="pz-reply-author">
    <span className="pz-avatar pz-reply-avatar" aria-hidden="true">{initials(item.name)}</span>
    <div className="pz-line">
      <strong>{item.name}</strong>
      {item.instructor && <span className="pz-reply-role">Instructor / TA</span>}
      <time className="pz-meta" dateTime={item.date}>{stamp(item.date)}</time>
    </div>
  </div>;
  return <div id={anchor} className={isAnswer ? "pz-reply pz-answer-entry" : depth ? "pz-reply pz-nested" : "pz-reply"}>
    <div className="pz-reply-header">
    {isAnswer && author}
    {item.kind === "discussion" && <div className="pz-line pz-discussion-status" data-resolved={Boolean(item.resolved)}>
      <strong>{item.resolved ? "Resolved" : "Unresolved"}</strong>
      {canEdit(item.author) && <button type="button" role="switch" aria-label="Resolved" aria-checked={Boolean(item.resolved)}
        title={item.resolved ? "Mark as Unresolved" : "Mark as Resolved"}
        disabled={busy} onClick={() => void mutate("reply:resolve", { resolved: !item.resolved })}>
        <span aria-hidden="true">{item.resolved ? "✓" : "×"}</span>
      </button>}
    </div>}
      <div className="pz-line pz-reply-controls">
        {copyStatus && <small role="status">{copyStatus}</small>}
        <button type="button" aria-label="Copy reply link" title="Copy reply link" onClick={async () => {
          const url = new URL(window.location.href);
          url.hash = anchor;
          try {
            await navigator.clipboard.writeText(url.href);
            setCopyStatus("Link copied");
          } catch { setCopyStatus("Could not copy link"); }
        }}><FiLink2 aria-hidden="true" /></button>
        {canEdit(item.author) && !edit && <EditActions
          label={item.kind === "answer" ? "Answer actions" : item.kind === "discussion" ? "Discussion actions" : "Reply actions"}
          showText={item.kind === "discussion"} busy={busy} onEdit={startEdit} onDelete={() => {
            if (window.confirm("Delete this response and its nested replies?")) void mutate("reply:delete");
          }} />}
      </div>
    </div>
    {!isAnswer && author}
    <div className="pz-reply-body">
    {edit ? <ResponseForm label="Edit response" initial={item.body} busy={busy} cancel={() => setEdit(false)}
      save={async (body) => { if (!await mutate("reply:edit", { body })) return false; setEdit(false); return true; }} /> :
      <RichContent value={item.body} />}
    {item.kind === "answer" && canEdit(item.author) && !edit &&
      <button type="button" disabled={busy} onClick={startEdit}>Edit</button>}
    {item.kind === "discussion" && item.likes !== undefined && <button type="button" className="pz-reply-like" aria-label={`Like discussion, ${item.likes} likes`}
      aria-pressed={Boolean(item.liked)} disabled={busy}
      onClick={() => void mutate("reply:like", { liked: !item.liked })}><FiThumbsUp aria-hidden="true" /> {item.likes}</button>}
    </div>
    {item.kind !== "answer" && <>
      {post.replies.filter((child) => child.parent === item.id).map((child) =>
        <ReplyEntry key={child.id} item={child} post={post} send={send} canEdit={canEdit} busy={busy} depth={depth + 1} />)}
      {!edit && <ResponseComposer label="Reply"
        prompt={item.kind === "discussion" ? "Reply to this follow-up discussion" : "Reply to this reply"}
        busy={busy} save={async (body) => !!await send({ action: "reply:add", id: post.id, kind: "reply", parent: item.id, body })} />}
    </>}
  </div>;
}

function ManageFolders({ folders, send, busy }: { folders: Folder[]; send: Send; busy: boolean }) {
  const [name, setName] = useState("");
  const [ids, setIds] = useState<string[]>([]);
  const [editing, setEditing] = useState("");
  const [draft, setDraft] = useState("");
  const [dragged, setDragged] = useState("");
  const [target, setTarget] = useState("");
  const sourceIndex = folders.findIndex((item) => item.id === dragged);
  return <section className="pz-panel">
    <h2>Manage Folders</h2>
    <form className="pz-line" onSubmit={async (event) => {
      event.preventDefault();
      if (await send({ action: "folder:add", name })) setName("");
    }}>
      <label>Folder name<input required maxLength={50} value={name} onChange={(event) => setName(event.target.value)} placeholder="Add a folder" /></label>
      <button className="pz-primary" disabled={busy || !name.trim()}>Add Folder</button>
    </form>
    <ul className="pz-manage">
      {folders.map((item, index) => <li key={item.id}
        data-drop={target === item.id && dragged !== item.id ? (index < sourceIndex ? "before" : "after") : undefined}
        onDragOver={(event) => {
          if (!dragged || busy) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setTarget(item.id);
        }}
        onDrop={(event) => {
          if (!dragged || busy) return;
          event.preventDefault();
          if (dragged !== item.id) void send({ action: "folder:move", id: dragged, targetId: item.id });
          setDragged("");
          setTarget("");
        }}>
        {editing === item.id ? <form className="pz-line pz-folder-row" onSubmit={async (event) => {
          event.preventDefault();
          if (await send({ action: "folder:edit", id: item.id, name: draft })) setEditing("");
        }}><input aria-label="Edit folder name" maxLength={50} value={draft} onChange={(event) => setDraft(event.target.value)} />
          <div className="pz-line pz-folder-row-actions">
            <button disabled={busy || !draft.trim()}>Save</button><button type="button" onClick={() => setEditing("")}>Cancel</button>
          </div></form> :
          <div className="pz-line pz-folder-row">
            <input type="checkbox" aria-label={`Select ${item.name}`} checked={ids.includes(item.id)}
              onChange={() => setIds(toggle(ids, item.id))} />
            <button type="button" className="pz-folder-handle" disabled={busy} draggable={!busy}
              aria-label={`Reorder ${item.name}`} aria-keyshortcuts="ArrowUp ArrowDown" title="Drag or use ↑ and ↓ to reorder"
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", item.id);
                event.dataTransfer.effectAllowed = "move";
                setDragged(item.id);
              }}
              onDragEnd={() => { setDragged(""); setTarget(""); }}
              onKeyDown={(event) => {
                if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                event.preventDefault();
                const next = folders[index + (event.key === "ArrowUp" ? -1 : 1)];
                if (next) void send({ action: "folder:move", id: item.id, targetId: next.id });
              }}><FiMenu aria-hidden="true" /></button>
            <span className="pz-folder-name">{item.name}</span>
            <button type="button" className="pz-folder-row-actions" disabled={busy}
              onClick={() => { setEditing(item.id); setDraft(item.name); }}>Edit</button>
          </div>}
      </li>)}
    </ul>
    <button disabled={busy || !ids.length} onClick={async () => {
      if (window.confirm("Delete selected folders? Posts will keep a folder.") && await send({ action: "folder:delete", ids })) setIds([]);
    }}>Delete selected folders</button>
  </section>;
}
