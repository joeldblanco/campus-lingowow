import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { auth } from '@/auth'
import { LibraryResourceStatus, LibraryResourceType } from '@prisma/client'
import { getUserAccessInfo } from '@/lib/library-access'
import { buildLibraryListWhere, parseLibraryFilterList } from '@/lib/library/library-list-where'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const session = await auth()

    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const validResourceTypes = new Set<string>(Object.values(LibraryResourceType))
    const types = parseLibraryFilterList([
      ...searchParams.getAll('types'),
      ...searchParams.getAll('type'),
    ]).filter((value): value is LibraryResourceType => validResourceTypes.has(value))
    const category = searchParams.get('category')
    const levels = parseLibraryFilterList([
      ...searchParams.getAll('levels'),
      ...searchParams.getAll('level'),
    ])
    const language = searchParams.get('language')
    const search = searchParams.get('search')
    const sort = searchParams.get('sort') || 'newest'
    const featured = searchParams.get('featured') === 'true'
    const savedOnly = searchParams.get('saved') === 'true'

    const skip = (page - 1) * limit

    // Get user access info to determine which resources they can see
    const userAccessInfo = await getUserAccessInfo(session?.user?.id || null)

    let orderBy: Record<string, string> = {}
    switch (sort) {
      case 'popular':
        orderBy = { viewCount: 'desc' }
        break
      case 'oldest':
        orderBy = { publishedAt: 'asc' }
        break
      case 'alphabetical':
        orderBy = { title: 'asc' }
        break
      default:
        orderBy = { publishedAt: 'desc' }
    }

    // The "saved/favorites" view only makes sense for a logged-in user; a guest
    // has nothing saved, so return an empty list instead of every resource.
    if (savedOnly && !session?.user?.id) {
      return NextResponse.json({
        resources: [],
        featuredResource: null,
        popularResources: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
        userAccess: {
          accessibleLevels: userAccessInfo.accessibleLevels,
          hasActiveSubscription: userAccessInfo.hasActiveSubscription,
          hasPremiumPlan: userAccessInfo.hasPremiumPlan,
        },
      })
    }

    // Fetch all resources (including restricted) for display with access badges
    const allResourcesWhere = buildLibraryListWhere({
      types,
      category,
      levels,
      language,
      search,
      savedByUserId: savedOnly ? session?.user?.id ?? null : null,
    })

    // Get all resources for display (with access level info)
    const allResources = await db.libraryResource.findMany({
      where: allResourcesWhere,
      include: {
        category: true,
        author: {
          select: {
            id: true,
            name: true,
            lastName: true,
            image: true,
          },
        },
        _count: {
          select: {
            userLikes: true,
            userSaves: true,
          },
        },
      },
      orderBy,
      skip,
      take: limit,
    })

    const allTotal = await db.libraryResource.count({ where: allResourcesWhere })

    // Get all popular resources (including restricted)
    const allPopularResources = await db.libraryResource.findMany({
      where: {
        status: LibraryResourceStatus.PUBLISHED,
      },
      include: {
        category: true,
        author: {
          select: {
            id: true,
            name: true,
            lastName: true,
            image: true,
          },
        },
        _count: {
          select: {
            userLikes: true,
            userSaves: true,
          },
        },
      },
      orderBy: { viewCount: 'desc' },
      take: 3,
    })

    // Get featured resource from all resources (including restricted)
    let allFeaturedResource = null
    if (featured) {
      allFeaturedResource = await db.libraryResource.findFirst({
        where: {
          status: LibraryResourceStatus.PUBLISHED,
        },
        include: {
          category: true,
          author: {
            select: {
              id: true,
              name: true,
              lastName: true,
              image: true,
            },
          },
        },
        orderBy: { viewCount: 'desc' },
      })
    }

    return NextResponse.json({
      resources: allResources,
      featuredResource: allFeaturedResource,
      popularResources: allPopularResources,
      pagination: {
        page,
        limit,
        total: allTotal,
        totalPages: Math.ceil(allTotal / limit),
      },
      userAccess: {
        accessibleLevels: userAccessInfo.accessibleLevels,
        hasActiveSubscription: userAccessInfo.hasActiveSubscription,
        hasPremiumPlan: userAccessInfo.hasPremiumPlan,
      },
    })
  } catch (error) {
    console.error('Error fetching library resources:', error)
    return NextResponse.json({ error: 'Error al obtener los recursos' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    // Check if user has permission to create resources
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: { roles: true, permissions: true },
    })

    const hasPermission =
      user?.roles.some((role) => ['ADMIN', 'EDITOR', 'TEACHER'].includes(role)) ||
      user?.permissions?.includes('library:create')

    if (!hasPermission) {
      return NextResponse.json({ error: 'No tienes permisos para crear recursos' }, { status: 403 })
    }

    const body = await request.json()

    const {
      title,
      description,
      excerpt,
      type,
      content,
      fileUrl,
      fileSize,
      fileFormat,
      thumbnailUrl,
      duration,
      language,
      level,
      tags,
      categoryId,
      metaTitle,
      metaDescription,
      status,
      accessLevel,
    } = body

    // Generate slug from title
    const baseSlug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')

    // Check for existing slug and make unique if needed
    let slug = baseSlug
    let counter = 1
    while (await db.libraryResource.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    const resource = await db.libraryResource.create({
      data: {
        title,
        slug,
        description,
        excerpt,
        type,
        content,
        fileUrl,
        fileSize,
        fileFormat,
        thumbnailUrl,
        duration,
        language: language || 'es',
        level,
        tags: tags || [],
        categoryId,
        authorId: session.user.id,
        metaTitle,
        metaDescription,
        status: status || LibraryResourceStatus.DRAFT,
        accessLevel: accessLevel || 'PUBLIC',
        publishedAt: status === LibraryResourceStatus.PUBLISHED ? new Date() : null,
      },
      include: {
        category: true,
        author: {
          select: {
            id: true,
            name: true,
            lastName: true,
            image: true,
          },
        },
      },
    })

    return NextResponse.json(resource, { status: 201 })
  } catch (error) {
    console.error('Error creating library resource:', error)
    return NextResponse.json({ error: 'Error al crear el recurso' }, { status: 500 })
  }
}
