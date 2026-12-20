import { prisma } from "../lib/prisma";

async function main() {
  // Q1: published หน้า 1 (5 รายการ) ใหม่ไปเก่า พร้อมผู้เขียนและหมวดหมู่
  const q1 = await prisma.post.findMany({
    where: { status: "published" },
    orderBy: { publishedAt: "desc" },
    skip: 0,
    take: 5,
    include: {
      author: { select: { name: true } },
      categories: { include: { category: true } },
    },
  });

  // Q2: published ในหมวดหมู่ slug = technology (Many-to-Many ผ่าน CategoryPost)
  const q2 = await prisma.post.findMany({
    where: {
      status: "published",
      categories: { some: { category: { slug: "technology" } } },
    },
  });

  // Q3: published ที่มีแท็ก slug = nextjs (Many-to-Many ผ่าน PostTag)
  const q3 = await prisma.post.findMany({
    where: {
      status: "published",
      tags: { some: { tag: { slug: "nextjs" } } },
    },
  });

  // Q4: บทความ 1 รายการตาม slug พร้อม Tag และความคิดเห็นที่อนุมัติแล้ว
  const q4 = await prisma.post.findFirst({
    where: { slug: "getting-started-nextjs-16-prisma", status: "published" },
    include: {
      tags: { include: { tag: true } },
      comments: { where: { isApproved: true } },
    },
  });

  // Q5: ผู้เขียน (role = author) พร้อมจำนวนบทความของแต่ละคน
  const q5 = await prisma.user.findMany({
    where: { role: "author" },
    select: { name: true, _count: { select: { posts: true } } },
  });

  // Q6: จำนวนบทความ published และ draft
  const [published, draft] = await Promise.all([
    prisma.post.count({ where: { status: "published" } }),
    prisma.post.count({ where: { status: "draft" } }),
  ]);

  console.log({
    q1: q1.length,
    q2: q2.length,
    q3: q3.length,
    q4: !!q4,
    q5,
    published,
    draft,
  });
}

main().finally(() => prisma.$disconnect());
