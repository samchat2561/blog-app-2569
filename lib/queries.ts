import { prisma } from "./prisma";

const DEFAULT_SIZE = 6;

function safePage(page: number) {
  return Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1;
}
function safeSize(size: number) {
  if (!Number.isFinite(size)) return DEFAULT_SIZE;
  return Math.min(50, Math.max(1, Math.floor(size)));
}

// ใช้ `as const` เพื่อให้ชนิดตรงกับ enum PostStatus
const published = { status: "published" as const };

export async function getPublishedPosts(page = 1, pageSize = DEFAULT_SIZE) {
  const p = safePage(page);
  const size = safeSize(pageSize);
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: published,
      orderBy: { publishedAt: "desc" },
      skip: (p - 1) * size,
      take: size,
      include: {
        author: { select: { name: true } },
        categories: { include: { category: true } },
        tags: { include: { tag: true } },
      },
    }),
    prisma.post.count({ where: published }),
  ]);
  return { posts, total, totalPages: Math.ceil(total / size) };
}

export async function getPostBySlug(slug: string) {
  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      author: { select: { name: true } },
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
      comments: {
        where: { isApproved: true },
        orderBy: { createdAt: "asc" },
        include: { user: { select: { name: true } } },
      },
    },
  });
  if (!post || post.status !== "published") return null; // draft ต้องคืน null (BR-02)
  return post;
}

export async function getPostsByCategory(slug: string, page = 1) {
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return null;
  const p = safePage(page);
  const where = {
    ...published,
    categories: { some: { category: { slug } } },
  };
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (p - 1) * DEFAULT_SIZE,
      take: DEFAULT_SIZE,
      include: { author: { select: { name: true } } },
    }),
    prisma.post.count({ where }),
  ]);
  return { category, posts, total };
}

export async function getPostsByTag(slug: string, page = 1) {
  const tag = await prisma.tag.findUnique({ where: { slug } });
  if (!tag) return null;
  const p = safePage(page);
  const where = {
    ...published,
    tags: { some: { tag: { slug } } },
  };
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (p - 1) * DEFAULT_SIZE,
      take: DEFAULT_SIZE,
      include: { author: { select: { name: true } } },
    }),
    prisma.post.count({ where }),
  ]);
  return { tag, posts, total };
}

export async function getBlogStats() {
  const [users, posts, publishedPosts, comments, likes, shares] =
    await Promise.all([
      prisma.user.count(),
      prisma.post.count(),
      prisma.post.count({ where: published }),
      prisma.comment.count(),
      prisma.like.count(),
      prisma.share.count(),
    ]);
  return { users, posts, publishedPosts, comments, likes, shares };
}
