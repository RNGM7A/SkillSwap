import type { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { IncomingCallBanner } from '@/components/IncomingCallBanner';
import { auth } from '@/lib/auth';

export function AppLayout({ children, showFooter = true }: { children: ReactNode; showFooter?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <Navbar />
      {auth.isAuthed() && <IncomingCallBanner />}
      <main className="flex-1">{children}</main>
      {showFooter && <Footer />}
    </div>
  );
}
