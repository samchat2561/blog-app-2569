export type Post = {
  id: number;
  title: string;
  excerpt: string;
};

export const posts: Post[] = [
  { id: 1, title: "เริ่มต้นกับ Next.js", excerpt: "สร้างโปรเจกต์แรกด้วย App Router" },
  { id: 2, title: "รู้จัก TypeScript", excerpt: "กำหนดชนิดข้อมูลเพื่อลดข้อผิดพลาด" },
  { id: 3, title: "จัดหน้าด้วย Tailwind CSS", excerpt: "ใช้ Utility Class จัด Layout" },
  { id: 4, title: "Flexbox และ Grid", excerpt: "เลือกวิธีเรียงองค์ประกอบให้เหมาะกับงาน" },
  { id: 5, title: "Responsive แบบ Mobile-first", excerpt: "เริ่มจากมือถือแล้วขยายไปจอใหญ่" },
  { id: 6, title: "ทำงานเป็นทีมด้วย Git", excerpt: "Commit, Branch และ Push ขึ้น GitHub" },
];
