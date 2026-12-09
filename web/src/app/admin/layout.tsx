import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Nook Admin' },
  robots: { index: false, follow: false }, // keep admin out of search engines
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return children;
}