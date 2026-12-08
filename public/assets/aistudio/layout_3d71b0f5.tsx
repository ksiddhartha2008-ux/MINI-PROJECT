import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers';
import { Sidebar } from '@/components/sidebar';
import { Dashboard } from '@/components/dashboard';
export const metadata: Metadata = { title: 'CoilGuard | MRI Gradient Coil Monitoring', description: 'Vibration-based MRI gradient coil condition monitoring dashboard.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers><div className="root-layout"><Sidebar/><main className="page-area">{children}</main></div></Providers></body></html>;
}
