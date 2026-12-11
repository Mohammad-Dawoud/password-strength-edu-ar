import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="mb-3 text-2xl font-bold">الصفحة غير موجودة</h1>
      <Link className="text-blue-600 underline" href="/">العودة إلى مختبر كلمات المرور</Link>
    </main>
  );
}
