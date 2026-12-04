import Link from "next/link";

const repositoryLinkClass = "text-blue-700 underline hover:text-blue-900";

export default function Labs() {
  const serverUrl = process.env.NEXT_PUBLIC_HTTP_SERVER;

  return (
    <div id="wd-labs">
      <h1>Labs</h1>
      <h2>Baoyuan Zeng</h2>
      <ul>
        <li>
          <Link href="/labs/lab1">Lab 1: HTML Examples</Link>
        </li>
        <li>
          <Link href="/labs/lab2">Lab 2: CSS Basics</Link>
        </li>
        <li>
          <Link href="/labs/lab3">Lab 3: JavaScript Fundamentals</Link>
        </li>
        <li>
          <Link href="/labs/lab4" id="wd-lab4-link">
            Lab 4: React Components
          </Link>
        </li>
        <li>
          <Link href="/labs/lab5">Lab 5: REST APIs with Express</Link>
        </li>
        <li>
          <Link href="/labs/lab6">Lab 6: Mongoose Todos</Link>
        </li>
        <li>
          <Link href="/" id="wd-kambaz-link">Kambaz</Link>
        </li>
        <li>
          <a
            id="wd-github"
            href="https://github.com/zengby-aa/webdev-client"
            className={repositoryLinkClass}
          >
            Next.js GitHub Repository
          </a>
        </li>
        <li>
          <a
            id="wd-server-github"
            href="https://github.com/zengby-aa/webdev-server"
            className={repositoryLinkClass}
          >
            Express GitHub Repository
          </a>
        </li>
        {serverUrl && (
          <li>
            <a id="wd-server-url" href={serverUrl} className={repositoryLinkClass}>
              Express Server
            </a>
          </li>
        )}
      </ul>
    </div>
  );
}

