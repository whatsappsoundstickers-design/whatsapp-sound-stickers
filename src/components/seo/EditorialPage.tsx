import React from "react";

interface EditorialPageProps {
  badge: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function EditorialPage({
  badge,
  title,
  subtitle,
  children,
}: EditorialPageProps) {
  return (
    <article className="mx-auto max-w-4xl px-3 py-6 sm:px-6 sm:py-10">
      <div className="neo-card min-w-0 bg-white p-4 sm:p-10">
        <span className="inline-block rounded-full border-2 border-[#17172D] bg-[#FFD43B] px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-[#17172D]">
          {badge}
        </span>
        <h1 className="mt-4 font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#17172D] sm:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-sm font-medium text-[#17172D]/75 sm:text-base">
            {subtitle}
          </p>
        )}
        <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#17172D]/90 sm:text-base">
          {children}
        </div>
      </div>
    </article>
  );
}
