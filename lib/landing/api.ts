// Strapi CMS integration stubs — the Strapi backend is not active.
// These stubs satisfy TypeScript imports in landing components that fall back to default data.

export interface HeroSection {
  id: number
  documentId: string
  Title: string
  Subtitle: string
  ButtonText: string
  ButtonLink: string
  SecondaryButtonText: string
  SecondaryButtonLink: string
  BackgroundImage: any
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export interface FAQItem {
  id: number
  documentId: string
  question: string
  answer: string
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export interface FAQSection {
  id: number
  documentId: string
  title: string
  description: string
  primaryButtonText: string
  primaryButtonLink: string
  secondaryButtonText: string
  secondaryButtonLink: string
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export interface FAQCategory {
  id: number | string
  documentId?: string
  label: string
  categoryId: string
  createdAt?: string
  updatedAt?: string
  publishedAt?: string
  questions?: any[]
}

export async function getHeroSection(): Promise<HeroSection | null> {
  return null
}

export async function getFAQItems(): Promise<FAQItem[]> {
  return []
}

export async function getFAQSection(): Promise<FAQSection | null> {
  return null
}

export async function getFAQCategories(): Promise<FAQCategory[]> {
  return []
}

export async function getAllFAQCategoriesWithQuestions(): Promise<FAQCategory[]> {
  return []
}

export function getStrapiMedia(media: any): string | null {
  if (!media) return null
  if (typeof media === 'string') return media
  if (media.url) return media.url
  return null
}
