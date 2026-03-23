import { ReactNode } from 'react';
import AppSidebar from './AppSidebar';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <AppSidebar />
      <main className="ml-20 p-6 max-w-5xl mx-auto">
        {children}
      </main>
    </div>
  );
}
