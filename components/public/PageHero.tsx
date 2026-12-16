import React from 'react';

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-ocean-mid/10 pb-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ochre">
        {eyebrow}
      </p>
      <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-ocean-dark sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ocean-mid">
            {description}
          </p>
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </div>
    </header>
  );
}
