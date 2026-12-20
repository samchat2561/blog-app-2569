// app/posts/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { getPublishedPosts } from "@/lib/queries";

type Props = { searchParams: Promise<{ page?: string }> };

async function PostList({ searchParams }: Props) {
  await connection(); // ทำงานตอน request แก้ blocking-prerender-current-time (Next.js 16)
  const { page } = await searchParams;
  const n = Number(page ?? 1);
  const current = Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1; // ?page=abc → 1
  const { posts, total, totalPages } = await getPublishedPosts(current);

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Posts (total: {total})</h1>

      {posts.length === 0 ? (
        <p className="mt-6">ไม่พบบทความ</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {posts.map((post) => (
            <li key={String(post.id)} className="rounded border p-4">
              <h2 className="text-lg font-semibold">{post.title}</h2>
              <p className="text-sm text-gray-600">by {post.author.name}</p>
              <p className="text-sm">
                {post.categories.map((c) => c.category.name).join(", ")}
              </p>
              <p className="text-sm text-blue-600">
                {post.tags.map((t) => `#${t.tag.slug}`).join(" ")}
              </p>
            </li>
          ))}
        </ul>
      )}

      <nav className="mt-6 flex items-center gap-4">
        {current > 1 ? (
          <Link href={`/posts?page=${current - 1}`}>‹ Previous</Link>
        ) : (
          <span className="text-gray-400">‹ Previous</span>
        )}
        <span>
          {current} / {Math.max(totalPages, 1)}
        </span>
        {current < totalPages ? (
          <Link href={`/posts?page=${current + 1}`}>Next ›</Link>
        ) : (
          <span className="text-gray-400">Next ›</span>
        )}
      </nav>
    </main>
  );
}

export default function PostsPage(props: Props) {
  return (
    <Suspense fallback={<p className="p-6">กำลังโหลด...</p>}>
      <PostList {...props} />
    </Suspense>
  );
}
