import type { ReactNode } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';

interface LegalPageProps {
  title: string;
  label: string;
  children: ReactNode;
}

export default function LegalPage({ title, label, children }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <main className="mx-auto max-w-[820px] px-5 pb-24 pt-[calc(var(--nav-h)+72px)] md:px-8 md:pt-[calc(var(--nav-h)+110px)]">
        <header className="mb-12 grid gap-4">
          <p className="text-xs font-semibold uppercase tracking-[.12em] text-accent">{label}</p>
          <h1 className="text-[clamp(36px,5vw,60px)] font-semibold leading-[1.05]">{title}</h1>
          <p className="text-sm text-muted">Last updated 29 November 2026</p>
        </header>
        <div className="grid gap-10 text-[15.5px] leading-relaxed text-muted [&_a]:text-accent [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-text [&_section]:grid [&_section]:gap-3">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
