import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between bg-slate-900 p-4 text-white">
      <Link href="/" className="font-bold">
        My Blog
      </Link>
      <div className="flex gap-4">
        <Link href="/">หน้าแรก</Link>
        <Link href="/about">เกี่ยวกับเรา</Link>
        <Link href="/posts">บทความ</Link>
      </div>
    </nav>
  );
}
