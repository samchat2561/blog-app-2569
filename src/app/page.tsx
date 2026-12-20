import { posts } from "../../lib/posts";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 p-6">
      <h1 className="mb-6 text-2xl font-bold">บทความล่าสุด</h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <article
            key={p.id}
            className="rounded-xl bg-white p-4 shadow hover:shadow-lg"
          >
            <h2 className="text-lg font-bold">{p.title}</h2>
            <p className="mt-2 text-gray-700">{p.excerpt}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
