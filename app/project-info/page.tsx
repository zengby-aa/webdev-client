import Link from "next/link";

export default function ProjectInfo() {
  return <main className="mx-auto max-w-2xl px-6 py-12">
    <h1 className="text-3xl font-semibold">Kambaz Pazza Project</h1>
    <p className="my-4">Baoyuan Zeng · CS 5610 Section 09 (21441), Fall 2026</p>
    <ul className="list-disc space-y-2 pl-6">
      <li><a className="underline" href="https://github.com/zengby-aa/webdev-client/tree/codex/pazza-final">Front-end GitHub repository</a></li>
      <li><a className="underline" href="https://github.com/zengby-aa/webdev-server/tree/codex/pazza-final">Server GitHub repository</a></li>
    </ul>
    <Link className="mt-6 inline-block underline" href="/">Back to the project</Link>
  </main>;
}
