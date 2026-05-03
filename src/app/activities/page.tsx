"use client";

export default function ActivitiesPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">جاري الانتقال للصفحة الرئيسية...</h1>
      <script dangerouslySetInnerHTML={{ __html: `window.location.href = "/";` }} />
    </div>
  );
}
