// prisma/seed.ts
import "dotenv/config";
import bcrypt from "bcryptjs"; // หรือ "bcryptjs"
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1) Users
  const passwordHash = await bcrypt.hash("password123", 10);
  const userInputs = [
    {
      name: "Admin",
      email: "admin@example.com",
      role: "admin",
      tagline: "ผู้ดูแลระบบ",
      bio: "ดูแลระบบและเนื้อหาทั้งหมดของบล็อก",
    },
    {
      name: "สมชาย นักเขียน",
      email: "author@example.com",
      role: "author",
      tagline: "เขียนเรื่องเทคโนโลยี",
      bio: "นักเขียนที่ชอบแชร์ความรู้",
    },
    {
      name: "สมหญิง ผู้อ่าน",
      email: "reader@example.com",
      role: "reader",
      tagline: null,
      bio: null,
    },
  ];
  const [admin, author, reader] = await Promise.all(
    userInputs.map((u) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: { ...u, password: passwordHash, emailVerifiedAt: new Date() },
      }),
    ),
  );

  // 2) Categories (หมวดหลักก่อน แล้วค่อยหมวดย่อย)
  const tech = await prisma.category.upsert({
    where: { slug: "technology" },
    update: {},
    create: { name: "เทคโนโลยี", slug: "technology", sort: 1 },
  });
  const web = await prisma.category.upsert({
    where: { slug: "web-development" },
    update: {},
    create: {
      name: "พัฒนาเว็บ",
      slug: "web-development",
      sort: 1,
      parentId: tech.id,
    },
  });
  const lifestyle = await prisma.category.upsert({
    where: { slug: "lifestyle" },
    update: {},
    create: { name: "ไลฟ์สไตล์", slug: "lifestyle", sort: 2 },
  });

  // 3) Tags
  const tagInputs = [
    { name: "Next.js", slug: "nextjs" },
    { name: "Prisma", slug: "prisma" },
    { name: "MySQL", slug: "mysql" },
    { name: "TypeScript", slug: "typescript" },
    { name: "Tailwind", slug: "tailwind" },
  ];
  const tags = await Promise.all(
    tagInputs.map((t) =>
      prisma.tag.upsert({ where: { slug: t.slug }, update: {}, create: t }),
    ),
  );
  const tagBySlug = Object.fromEntries(tags.map((t) => [t.slug, t]));

  // 4) Posts + ตารางเชื่อม (ตัวอย่าง 3 บทความ ใบงานต้องมี ≥ 6)
  const postInputs = [
    {
      title: "เริ่มต้นใช้งาน Next.js 16 กับ Prisma",
      slug: "getting-started-nextjs-16-prisma",
      excerpt: "ขั้นตอนเชื่อมต่อ Next.js 16 กับ MySQL",
      content: "# เริ่มต้นใช้งาน",
      isFeatured: true,
      status: "published",
      publishedAt: new Date(),
      authorId: author.id,
      categoryIds: [tech.id, web.id],
      tagSlugs: ["nextjs", "prisma", "mysql"],
    },
    {
      title: "TypeScript เบื้องต้น",
      slug: "typescript-basics",
      excerpt: "type, interface และ generic",
      content: "# TypeScript เบื้องต้น",
      isFeatured: false,
      status: "published",
      publishedAt: new Date(),
      authorId: author.id,
      categoryIds: [tech.id],
      tagSlugs: ["typescript"],
    },
    {
      title: "แผนเขียนบทความเดือนหน้า",
      slug: "next-month-plan-draft",
      excerpt: null,
      content: "ร่างบทความ ยังไม่เผยแพร่",
      isFeatured: false,
      status: "draft",
      publishedAt: null,
      authorId: admin.id,
      categoryIds: [lifestyle.id],
      tagSlugs: [],
    },
  ];

  const posts = [];
  for (const { categoryIds, tagSlugs, ...data } of postInputs) {
    const post = await prisma.post.upsert({
      where: { slug: data.slug },
      update: {},
      create: data,
    });
    posts.push(post);
    await prisma.categoryPost.createMany({
      data: categoryIds.map((categoryId) => ({ categoryId, postId: post.id })),
      skipDuplicates: true,
    });
    await prisma.postTag.createMany({
      data: tagSlugs.map((slug) => ({
        postId: post.id,
        tagId: tagBySlug[slug].id,
      })),
      skipDuplicates: true,
    });
  }
  const [post1, post2] = posts;

  // 5) Comments (+ reply + guest ที่ยังไม่อนุมัติ)
  let parent = await prisma.comment.findFirst({
    where: { postId: post1.id, userId: reader.id },
  });
  if (!parent) {
    parent = await prisma.comment.create({
      data: {
        postId: post1.id,
        userId: reader.id,
        body: "บทความมีประโยชน์มากครับ",
        isApproved: true,
      },
    });
    await prisma.comment.create({
      data: {
        postId: post1.id,
        userId: author.id,
        parentId: parent.id,
        body: "ยินดีครับ",
        isApproved: true,
      },
    });
    await prisma.comment.create({
      data: {
        postId: post1.id,
        guestName: "ผู้เยี่ยมชม",
        guestEmail: "guest@example.com",
        body: "รอการอนุมัติจากผู้ดูแล",
        isApproved: false,
      },
    });
  }

  // 6) Likes (unique: userId + postId)
  for (const [userId, postId] of [
    [reader.id, post1.id],
    [reader.id, post2.id],
    [author.id, post1.id],
  ] as const) {
    await prisma.like.upsert({
      where: { userId_postId: { userId, postId } },
      update: {},
      create: { userId, postId },
    });
  }

  // 7) Shares
  if ((await prisma.share.count({ where: { postId: post1.id } })) === 0) {
    await prisma.share.createMany({
      data: [
        { postId: post1.id, userId: reader.id, platform: "facebook" },
        { postId: post1.id, userId: null, platform: "copy_link" },
        { postId: post2.id, userId: reader.id, platform: "line" },
      ],
    });
  }
  console.log("seed สำเร็จ (รหัสผ่านทดสอบ: password123)");
}

main()
  .catch((e) => {
    console.error("seed ล้มเหลว:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
