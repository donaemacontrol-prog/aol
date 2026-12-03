export type AuthorProfile = {
  id: string
  display_name: string
  public_role: string
  avatar_url: string | null
}

export type NewsPost = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  content: string
  cover_image_url: string | null
  tags: string[]
  status: 'draft' | 'published'
  author_id: string | null
  author_name: string
  author_role: string
  author_avatar_url: string | null
  published_at: string | null
  created_at: string
  updated_at: string
}

export type SiteSettings = {
  id: string
  version: string
  updated_at: string
}
