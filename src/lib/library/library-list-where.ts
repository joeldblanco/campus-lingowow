import { LibraryResourceStatus, type LibraryResourceType } from '@prisma/client'

export interface LibraryListFilters {
  type?: LibraryResourceType | null
  types?: LibraryResourceType[] | null
  category?: string | null
  level?: string | null
  levels?: string[] | null
  language?: string | null
  search?: string | null
  /**
   * When set, restrict results to resources this user has saved (favorites).
   * Leave null/undefined for the normal, unfiltered listing.
   */
  savedByUserId?: string | null
}

/**
 * Splits comma-separated or repeated query parameter values into a trimmed,
 * deduplicated list of non-empty strings.
 */
export function parseLibraryFilterList(values: (string | null | undefined)[]): string[] {
  const seen = new Set<string>()
  for (const raw of values) {
    if (!raw) continue
    for (const part of raw.split(',')) {
      const trimmed = part.trim()
      if (trimmed) seen.add(trimmed)
    }
  }
  return Array.from(seen)
}

/**
 * Builds the Prisma `where` clause for the public library listing, including the
 * optional "saved/favorites" filter (Trello card "Sección de favoritos para los
 * recursos"). Pure function so the filtering logic is unit-testable.
 */
export function buildLibraryListWhere(filters: LibraryListFilters): Record<string, unknown> {
  const where: Record<string, unknown> = {
    status: LibraryResourceStatus.PUBLISHED,
  }

  const normalizedTypes =
    filters.types && filters.types.length > 0
      ? Array.from(new Set(filters.types.filter(Boolean)))
      : filters.type
        ? [filters.type]
        : []

  if (normalizedTypes.length === 1) {
    where.type = normalizedTypes[0]
  } else if (normalizedTypes.length > 1) {
    where.type = { in: normalizedTypes }
  }

  if (filters.category) where.category = { slug: filters.category }

  const normalizedLevels =
    filters.levels && filters.levels.length > 0
      ? parseLibraryFilterList(filters.levels)
      : filters.level
        ? parseLibraryFilterList([filters.level])
        : []

  if (normalizedLevels.length === 1) {
    where.level = normalizedLevels[0]
  } else if (normalizedLevels.length > 1) {
    where.level = { in: normalizedLevels }
  }

  if (filters.language) where.language = filters.language
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
      { tags: { has: filters.search } },
    ]
  }
  if (filters.savedByUserId) {
    where.userSaves = { some: { userId: filters.savedByUserId } }
  }

  return where
}
