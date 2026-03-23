import { ReactNode } from 'react';
import AppSidebar from './AppSidebar';
import RightSidebar from './RightSidebar';

interface AppLayoutProps {
  children: ReactNode;
  showRightSidebar?: boolean;
}

export default function AppLayout({ children, showRightSidebar = true }: AppLayoutProps) {
  return (
    <div className="min-h-screen">
      <AppSidebar />
      <div className="ml-20 p-6 flex gap-6 max-w-[1200px] mx-auto">
        <main className="flex-1 min-w-0">
          {children}
        </main>
        {showRightSidebar && <RightSidebar />}
      </div>
    </div>
  );
}
