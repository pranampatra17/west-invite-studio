import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'West Invite Studio', description: 'Create beautiful Odisha-inspired digital wedding invitations.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
