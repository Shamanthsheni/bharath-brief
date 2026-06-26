import { supabase } from '@/lib/supabase';
import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://bharatbrief.vercel.app';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${baseUrl}/briefs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
  ];

  // Published briefs
  const { data: briefs } = await supabase
    .from('briefs')
    .select('slug, published_at, updated_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  const briefPages: MetadataRoute.Sitemap = (briefs || []).map((brief) => ({
    url: `${baseUrl}/briefs/${brief.slug}`,
    lastModified: new Date(brief.updated_at || brief.published_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticPages, ...briefPages];
}
