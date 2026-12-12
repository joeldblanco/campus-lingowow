import { describe, it, expect, vi } from 'vitest'

vi.mock('@prisma/client', () => ({
  LibraryResourceStatus: { PUBLISHED: 'PUBLISHED' },
}))

import { buildLibraryListWhere, parseLibraryFilterList } from './library-list-where'

describe('parseLibraryFilterList', () => {
  it('splits comma-separated values, trims whitespace, ignores blanks, and deduplicates', () => {
    expect(parseLibraryFilterList(['A1, A2', 'A2,B1', '', null, undefined, ' B2 '])).toEqual([
      'A1',
      'A2',
      'B1',
      'B2',
    ])
  })
})

describe('buildLibraryListWhere', () => {
  it('always restricts to published resources', () => {
    expect(buildLibraryListWhere({})).toEqual({ status: 'PUBLISHED' })
  })

  it('scopes results to the saved resources of the given user', () => {
    expect(buildLibraryListWhere({ savedByUserId: 'user-1' })).toEqual({
      status: 'PUBLISHED',
      userSaves: { some: { userId: 'user-1' } },
    })
  })

  it('does not add a saved filter when savedByUserId is null', () => {
    expect(buildLibraryListWhere({ savedByUserId: null })).not.toHaveProperty('userSaves')
  })

  it('applies type, category, level and language filters', () => {
    expect(
      buildLibraryListWhere({
        type: 'VIDEO' as never,
        category: 'grammar',
        level: 'A1',
        language: 'en',
      })
    ).toEqual({
      status: 'PUBLISHED',
      type: 'VIDEO',
      category: { slug: 'grammar' },
      level: 'A1',
      language: 'en',
    })
  })

  it('uses Prisma in filters when multiple types and levels are provided', () => {
    expect(
      buildLibraryListWhere({
        types: ['ARTICLE', 'VIDEO'] as never[],
        levels: ['A1', 'A2', 'B1', 'B2'],
      })
    ).toEqual({
      status: 'PUBLISHED',
      type: { in: ['ARTICLE', 'VIDEO'] },
      level: { in: ['A1', 'A2', 'B1', 'B2'] },
    })
  })

  it('uses direct equality when a single type or level is provided via array', () => {
    expect(
      buildLibraryListWhere({
        types: ['PDF'] as never[],
        levels: ['B1'],
      })
    ).toEqual({
      status: 'PUBLISHED',
      type: 'PDF',
      level: 'B1',
    })
  })

  it('expands comma-separated level groups into an in filter', () => {
    expect(
      buildLibraryListWhere({
        level: 'A1,A2',
      })
    ).toEqual({
      status: 'PUBLISHED',
      level: { in: ['A1', 'A2'] },
    })
  })

  it('builds an OR search across title, description and tags', () => {
    const where = buildLibraryListWhere({ search: 'verbs' })
    expect(where.OR).toEqual([
      { title: { contains: 'verbs', mode: 'insensitive' } },
      { description: { contains: 'verbs', mode: 'insensitive' } },
      { tags: { has: 'verbs' } },
    ])
  })
})
