# Kambaz Pazza

Baoyuan Zeng · CS 5610 Section 09 · Fall 2026

Pazza adds a course Q&A board to Kambaz. Students and instructors can post questions or notes, organize posts by folder, and continue conversations in threaded follow-ups.

- [Live project landing page](https://webdev-client-git-codex-pazza-final-cs5610.vercel.app/project-info)
- [Frontend source](https://github.com/zengby-aa/webdev-client/tree/codex/pazza-final)
- [Backend source](https://github.com/zengby-aa/webdev-server/tree/codex/pazza-final)

## User guide

1. Sign in to Kambaz, open an enrolled course, and select **Pazza**. With no post selected, **Class at a Glance** shows the counts for that course.
2. Select **New Post**, choose **Question** or **Note**, set who can see it, select at least one folder, then enter a summary and rich-text details.
3. Use the folder bar or search field to narrow the post list. Opening a post highlights it and displays its content and responses.
4. On a question, students and instructors can start the answer for their role. Use **Follow-up Discussions** for ongoing conversation and **Reply** to continue a thread. The discussion author or an instructor can change its resolved status.
5. Instructors can open **Manage Class → Manage Folders** to add, rename, delete, or reorder folders. Drag a folder's handle or focus it and press the up or down arrow. Folder changes appear in the course immediately.

## Design and architecture

The Next.js client renders the board, rich-text editor, and role-specific controls. It forwards API requests through the same-origin `/express-api` rewrite to the Node/Express server. The server uses the Kambaz session and course roster to check authorization, filters private posts before returning them, and stores boards in MongoDB by course ID.

Each question supports a student answer and an instructor answer. Follow-up replies use parent IDs to preserve the discussion thread. After a write, the client renders the updated board returned by the API. The browser remembers the selected post and folder per course and account, and verifies that restored selections are still visible.

## Run locally

1. Install dependencies with `npm ci` in both repositories. Use Node.js 22 or later.
2. Copy the backend's `.env.example` to `.env` and configure MongoDB, the frontend origin, and a session secret. Run `npm run dev` in the backend with a Kambaz database that has course and user data.
3. Set `NEXT_PUBLIC_HTTP_SERVER` to the backend origin, such as `http://localhost:4000`, and run `npm run dev` in the frontend. Open [local Kambaz](http://localhost:3000).
