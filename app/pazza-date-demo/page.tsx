import { postGroup } from "../(kambaz)/courses/[cid]/pazza/postGroup";
import "../(kambaz)/courses/[cid]/pazza/pazza.css";

const referenceDate = new Date(2026, 11, 5, 12);
const examples = [
  [12, 5, "Project demo checklist"],
  [12, 4, "How do I test a private post?"],
  [12, 2, "Where can I find the Lab 6 starter files?"],
  [11, 27, "MongoDB connection troubleshooting"],
  [11, 20, "Assignment 5 review"],
  [11, 18, "Question about REST route parameters"],
  [11, 9, "Lab 4 office hours"],
  [11, 3, "Midterm review notes"],
] as const;

export default function PazzaDateDemo() {
  const groups = Map.groupBy(examples, ([month, day]) =>
    postGroup(new Date(2026, month - 1, day, 12).toISOString(), referenceDate));

  return <main className="pz mx-auto max-w-xl p-5">
    <header className="pz-header"><h1>Pazza date groups</h1></header>
    <p className="my-3">Sample posts as of December 5, 2026. Click a heading to collapse or expand that group.</p>
    <section className="pz-panel pz-list" aria-label="Example posts">
      {[...groups].map(([label, posts]) => <details key={label} className="pz-post-group" open>
        <summary>{label}</summary>
        <ul>
          {posts.map(([month, day, title]) => <li key={title} className="border-b border-slate-200 px-3 py-2">
            <div className="pz-item-heading"><strong>{title}</strong>
              <time dateTime={new Date(2026, month - 1, day, 12).toISOString().slice(0, 10)}>{month}/{day}</time>
            </div>
          </li>)}
        </ul>
      </details>)}
    </section>
  </main>;
}
