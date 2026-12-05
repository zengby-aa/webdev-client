import Link from "next/link";

export default function Kambaz() {
  return <main className="mx-auto max-w-2xl px-6 py-12">
    <h1 className="text-3xl font-semibold">Kambaz Pazza</h1>
    <p className="my-4">Ask questions, share notes, and discuss answers in your Kambaz courses.</p>
    <div className="flex flex-wrap gap-5">
      <Link className="underline" href="/account/signin">Sign in to Kambaz</Link>
      <Link className="underline" href="/project-info">Project information</Link>
      <Link className="underline" href="/labs">Labs</Link>
    </div>
  </main>;
}
