
import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import PublicInvitation from '@/components/PublicInvitation';

export const dynamic = 'force-dynamic';

export default async function PublicInvite({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) notFound();

  const db = createClient(url, key);

  const { data, error } = await db
    .from('invitations')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error || !data) notFound();

  return <PublicInvitation data={data} />;
}
