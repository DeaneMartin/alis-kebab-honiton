import { MetadataRoute } from 'next';

const BASE_URL = 'https://aliskebabhoniton.co.uk';

const categories = [
  'kebabs', 'combination-kebabs', 'wraps', 'burgers', 'pizzas',
  'peri-peri', 'chicken', 'sides', 'kids-meals', 'desserts',
  'drinks', 'meal-deals', 'sauces-extras',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 1 },
    { url: `${BASE_URL}/menu`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.9 },
    { url: `${BASE_URL}/privacy`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.3 },
    { url: `${BASE_URL}/terms`, lastModified: new Date(), changeFrequency: 'monthly' as const, priority: 0.3 },
  ];

  const categoryPages = categories.map((slug) => ({
    url: `${BASE_URL}/menu/${slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...categoryPages];
}
