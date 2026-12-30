'use client'

import { useState, useEffect, useCallback } from 'react'
import Header from '@/components/public-components/header'
import Footer from '@/components/public-components/footer'
import { Button } from '@/components/ui/button'
import { FetchErrorAlert } from '@/components/shared/fetch-error-alert'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import {
  LibraryFilterPanel,
  PROFICIENCY_LEVEL_GROUPS,
} from '@/components/library/library-filter-panel'
import { formatUserName } from '@/lib/utils/name-formatter'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Search,
  BookOpen,
  FileText,
  Video,
  FileIcon,
  Headphones,
  Star,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Image as ImageIcon,
  BarChart3,
  FileCode,
  ClipboardList,
  List,
  File,
  Eye,
  Heart,
  Bookmark,
  Lock,
  Crown,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import Link from 'next/link'
import NextImage from 'next/image'
import { useSearchParams } from 'next/navigation'
import { LibraryResourceType, LibraryResourceAccess } from '@prisma/client'
import type {
  LibraryResource,
  LibraryCategory,
  LibraryResourcesResponse,
} from '@/lib/types/library'
import { RESOURCE_TYPE_LABELS, ACCESS_LEVEL_LABELS } from '@/lib/types/library'

const defaultCategories = [{ id: 'all', slug: 'all', name: 'Todos los Recursos', icon: 'BookOpen' }]

const getTypeIcon = (type: LibraryResourceType) => {
  const iconMap: Record<LibraryResourceType, React.ReactNode> = {
    ARTICLE: <FileText className="h-3.5 w-3.5" />,
    PDF: <FileIcon className="h-3.5 w-3.5" />,
    IMAGE: <ImageIcon className="h-3.5 w-3.5" />,
    AUDIO: <Headphones className="h-3.5 w-3.5" />,
    VIDEO: <Video className="h-3.5 w-3.5" />,
    INFOGRAPHIC: <BarChart3 className="h-3.5 w-3.5" />,
    TEMPLATE: <FileCode className="h-3.5 w-3.5" />,
    EXERCISE_SHEET: <ClipboardList className="h-3.5 w-3.5" />,
    GRAMMAR_GUIDE: <BookOpen className="h-3.5 w-3.5" />,
    VOCABULARY_LIST: <List className="h-3.5 w-3.5" />,
    OTHER: <File className="h-3.5 w-3.5" />,
  }
  return iconMap[type] || <File className="h-3.5 w-3.5" />
}

const formatDate = (date: Date | string | null) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const formatViewCount = (count: number) => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k vistas`
  }
  return `${count} vistas`
}

const formatDuration = (seconds: number | null) => {
  if (!seconds) return null
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return `${hours}h ${remainingMinutes}min`
}

const getAccessBadge = (accessLevel: LibraryResourceAccess) => {
  switch (accessLevel) {
    case 'PRIVATE':
      return (
        <Badge className="gap-1 bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-100">
          <Lock className="h-3 w-3" />
          {ACCESS_LEVEL_LABELS.PRIVATE}
        </Badge>
      )
    case 'PREMIUM':
      return (
        <Badge className="gap-1 bg-purple-100 text-purple-800 border-purple-300 hover:bg-purple-100">
          <Crown className="h-3 w-3" />
          {ACCESS_LEVEL_LABELS.PREMIUM}
        </Badge>
      )
    default:
      return null
  }
}

export default function LibraryPage() {
  const searchParams = useSearchParams()

  const [resources, setResources] = useState<LibraryResource[]>([])
  const [popularResources, setPopularResources] = useState<LibraryResource[]>([])
  const [featuredResource, setFeaturedResource] = useState<LibraryResource | null>(null)
  const [categories, setCategories] = useState<LibraryCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  })

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all')
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [selectedFormats, setSelectedFormats] = useState<LibraryResourceType[]>([])
  const [selectedLevels, setSelectedLevels] = useState<string[]>([])
  const [language, setLanguage] = useState(() => {
    const urlLanguage = searchParams.get('language')
    // Only 'en' is currently enabled - validate URL parameter
    return urlLanguage === 'en' ? 'en' : 'en'
  })
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest')
  const [savedOnly, setSavedOnly] = useState(false)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch('/api/library/categories')
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`)
      }
      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }, [])

  const fetchResources = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      params.set('page', pagination.page.toString())
      params.set('limit', pagination.limit.toString())
      params.set('sort', sortBy)
      params.set('featured', 'true')

      if (selectedCategory !== 'all') {
        params.set('category', selectedCategory)
      }
      if (searchQuery) {
        params.set('search', searchQuery)
      }
      if (selectedFormats.length > 0) {
        params.set('types', selectedFormats.join(','))
      }
      if (selectedLevels.length > 0) {
        const expandedLevels = selectedLevels.flatMap((group) =>
          group
            .split(',')
            .map((level) => level.trim())
            .filter(Boolean)
        )
        if (expandedLevels.length > 0) {
          params.set('levels', expandedLevels.join(','))
        }
      }
      if (language) {
        params.set('language', language)
      }
      if (savedOnly) {
        params.set('saved', 'true')
      }

      const response = await fetch(`/api/library?${params.toString()}`)
      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`)
      }
      const data: LibraryResourcesResponse = await response.json()
      setResources(data.resources)
      setPopularResources(data.popularResources)
      setFeaturedResource(data.featuredResource)
      setPagination(data.pagination)
    } catch (err) {
      console.error('Error fetching resources:', err)
      setResources([])
      setError('No pudimos cargar los recursos de la biblioteca. Por favor, intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [
    pagination.page,
    pagination.limit,
    sortBy,
    selectedCategory,
    searchQuery,
    selectedFormats,
    selectedLevels,
    language,
    savedOnly,
  ])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  useEffect(() => {
    fetchResources()
  }, [fetchResources])

  const toggleFormat = (formatId: LibraryResourceType) => {
    setSelectedFormats((prev) =>
      prev.includes(formatId) ? prev.filter((f) => f !== formatId) : [...prev, formatId]
    )
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const toggleLevel = (level: string) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((l) => l !== level) : [...prev, level]
    )
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const handleLanguageChange = (nextLanguage: string) => {
    setLanguage(nextLanguage)
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const handleSortChange = (nextSort: string) => {
    setSortBy(nextSort)
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const clearAllFilters = () => {
    setSelectedCategory('all')
    setSelectedFormats([])
    setSelectedLevels([])
    setSearchQuery('')
    setSavedOnly(false)
    setLanguage('en')
    setPagination((prev) => ({ ...prev, page: 1 }))
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPagination((prev) => ({ ...prev, page: 1 }))
    fetchResources()
  }

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }))
  }

  const allCategories = [
    ...defaultCategories,
    ...categories.map((cat) => ({
      id: cat.slug,
      slug: cat.slug,
      name: cat.name,
      icon: cat.icon || 'BookOpen',
    })),
  ]

  const activeDrawerFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) + selectedLevels.length + selectedFormats.length

  const activeCategoryLabel =
    selectedCategory !== 'all'
      ? allCategories.find((c) => c.id === selectedCategory)?.name || selectedCategory
      : null

  const activeFilterChips: { key: string; label: string; onRemove: () => void }[] = [
    ...(activeCategoryLabel
      ? [
          {
            key: `category-${selectedCategory}`,
            label: activeCategoryLabel,
            onRemove: () => handleCategoryChange('all'),
          },
        ]
      : []),
    ...selectedLevels.map((levelId) => ({
      key: `level-${levelId}`,
      label:
        PROFICIENCY_LEVEL_GROUPS.find((group) => group.id === levelId)?.label || levelId,
      onRemove: () => toggleLevel(levelId),
    })),
    ...selectedFormats.map((formatId) => ({
      key: `format-${formatId}`,
      label: RESOURCE_TYPE_LABELS[formatId] || formatId,
      onRemove: () => toggleFormat(formatId),
    })),
    ...(searchQuery.trim()
      ? [
          {
            key: 'search-query',
            label: `Búsqueda: "${searchQuery.trim()}"`,
            onRemove: () => {
              setSearchQuery('')
              setPagination((prev) => ({ ...prev, page: 1 }))
            },
          },
        ]
      : []),
    ...(savedOnly
      ? [
          {
            key: 'saved-only',
            label: 'Guardados',
            onRemove: () => {
              setSavedOnly(false)
              setPagination((prev) => ({ ...prev, page: 1 }))
            },
          },
        ]
      : []),
  ]

  const hasActiveFilters = activeFilterChips.length > 0

  return (
    <div className="flex flex-col min-h-screen">
      <Header compactOnMobile />

      <div className="flex flex-1">
        {/* Sidebar Navigation & Filters */}
        <aside className="hidden lg:flex w-72 flex-col border-r bg-background p-6 overflow-y-auto sticky top-16 h-[calc(100vh-64px)]">
          <LibraryFilterPanel
            categories={allCategories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategoryChange}
            selectedLevels={selectedLevels}
            onToggleLevel={toggleLevel}
            selectedFormats={selectedFormats}
            onToggleFormat={toggleFormat}
            language={language}
            onLanguageChange={handleLanguageChange}
            showCategorySubtitle
            className="flex-1"
          />
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 px-4 sm:px-8 py-8 lg:px-12 max-w-[1600px] mx-auto w-full">
          {/* Header & Search */}
          <section className="mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
                  Biblioteca de Recursos
                </h1>
                <p className="text-muted-foreground">
                  Descubre artículos, videos y guías para dominar tu idioma objetivo.
                </p>
              </div>
            </div>

            {/* Large Search Bar */}
            <form onSubmit={handleSearch} className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-6 w-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
              </div>
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-24 py-6 text-lg rounded-xl"
                placeholder="Buscar guías de gramática, listas de vocabulario o consejos culturales..."
              />
              <Button type="submit" className="absolute inset-y-2 right-2 px-6">
                Buscar
              </Button>
            </form>
          </section>

          {/* Featured/Hero Resource */}
          {loading ? (
            <section className="mb-12">
              <Skeleton className="w-full h-[360px] rounded-2xl" />
            </section>
          ) : featuredResource ? (
            <section className="mb-12">
              <Link href={`/library/${featuredResource.slug}`}>
                <div className="rounded-2xl overflow-hidden bg-muted grid md:grid-cols-2 items-center group border">
                  <div
                    className="aspect-[3/2] bg-contain bg-no-repeat bg-center"
                    style={{
                      backgroundImage: featuredResource.thumbnailUrl
                        ? `url('${featuredResource.thumbnailUrl}')`
                        : "url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=1200')",
                    }}
                  />

                  <div className="p-6 md:p-8 w-full">
                    <Badge variant="secondary" className="mb-4">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Destacado
                    </Badge>
                    <h2 className="text-2xl md:text-3xl font-bold mb-3 leading-tight group-hover:text-primary transition-colors">
                      {featuredResource.title}
                    </h2>
                    <p className="text-muted-foreground text-base mb-6">
                      {featuredResource.description || featuredResource.excerpt}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        {featuredResource.author.image ? (
                          <NextImage
                            src={featuredResource.author.image}
                            alt={featuredResource.author.name}
                            width={24}
                            height={24}
                            className="size-6 rounded-full object-cover"
                          />
                        ) : (
                          <div className="size-6 rounded-full bg-primary/20" />
                        )}
                        <span>Por {formatUserName(featuredResource.author) || 'Sin autor'}</span>
                      </div>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {formatViewCount(featuredResource.viewCount)}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(featuredResource.publishedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </section>
          ) : null}

          {/* Popular Resources Section - Only show if not sorting by popular to avoid duplication */}
          {sortBy !== 'popular' && (
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-500" />
                  Recursos Populares
                </h2>
                <button
                  onClick={() => setSortBy('popular')}
                  className="text-sm font-medium text-primary hover:underline flex items-center gap-1 group"
                >
                  Ver todos{' '}
                  <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <Skeleton className="aspect-video" />
                      <CardContent className="p-5">
                        <Skeleton className="h-4 w-20 mb-2" />
                        <Skeleton className="h-6 w-full mb-2" />
                        <Skeleton className="h-4 w-full mb-4" />
                        <Skeleton className="h-8 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {popularResources.map((resource) => (
                    <Link key={resource.id} href={`/library/${resource.slug}`}>
                      <Card className="group overflow-hidden hover:shadow-xl hover:border-primary/30 transition-all duration-300 h-full">
                        <div className="relative aspect-video overflow-hidden">
                          <div
                            className="absolute inset-0 bg-contain bg-no-repeat bg-center"
                            style={{
                              backgroundImage: resource.thumbnailUrl
                                ? `url('${resource.thumbnailUrl}')`
                                : `url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600')`,
                            }}
                          />
                          <div className="absolute top-3 left-3 flex gap-2">
                            <Badge
                              variant="secondary"
                              className="gap-1 bg-white/90 text-foreground"
                            >
                              {getTypeIcon(resource.type)}
                              {RESOURCE_TYPE_LABELS[resource.type]}
                            </Badge>
                            {getAccessBadge(resource.accessLevel)}
                          </div>
                          {resource.duration && (
                            <div className="absolute bottom-3 right-3">
                              <Badge variant="secondary" className="bg-black/70 text-white">
                                {formatDuration(resource.duration)}
                              </Badge>
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5">
                          {resource.category && (
                            <Badge variant="outline" className="mb-2 text-primary">
                              {resource.category.name}
                            </Badge>
                          )}
                          <h3 className="text-lg font-bold mb-2 leading-snug group-hover:text-primary transition-colors">
                            {resource.title}
                          </h3>
                          <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                            {resource.excerpt || resource.description}
                          </p>
                          <div className="pt-4 border-t flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {resource.author.image ? (
                                <NextImage
                                  src={resource.author.image}
                                  alt={resource.author.name}
                                  width={24}
                                  height={24}
                                  className="size-6 rounded-full object-cover"
                                />
                              ) : (
                                <div className="size-6 rounded-full bg-primary/20" />
                              )}
                              <span className="text-xs text-muted-foreground">
                                {resource.author.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Eye className="h-3 w-3" />
                                {resource.viewCount}
                              </span>
                              <span className="flex items-center gap-1">
                                <Heart className="h-3 w-3" />
                                {resource.likeCount}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Latest Additions Section */}
          <section>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                {savedOnly
                  ? 'Guardados'
                  : sortBy === 'popular'
                    ? 'Todos los Recursos'
                    : 'Últimas Adiciones'}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Sheet open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
                  <SheetTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      aria-label="Abrir filtros"
                      className={`lg:hidden gap-2 rounded-full ${
                        activeDrawerFilterCount > 0
                          ? 'border-primary bg-primary/10 text-primary hover:bg-primary/15'
                          : ''
                      }`}
                    >
                      <SlidersHorizontal className="h-4 w-4" />
                      <span>Filtros</span>
                      {activeDrawerFilterCount > 0 && (
                        <Badge
                          variant="default"
                          className="h-5 min-w-5 rounded-full px-1.5 text-[11px] leading-none"
                        >
                          {activeDrawerFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="flex w-[85%] max-w-[340px] flex-col gap-0 p-0"
                  >
                    <SheetHeader className="shrink-0 border-b px-4 py-3.5 text-left">
                      <SheetTitle>Filtros</SheetTitle>
                      <SheetDescription className="sr-only">
                        Filtra los recursos de la biblioteca por categoría, nivel de competencia,
                        formato e idioma
                      </SheetDescription>
                    </SheetHeader>
                    <div className="flex-1 overflow-y-auto px-4 py-4">
                      <LibraryFilterPanel
                        categories={allCategories}
                        selectedCategory={selectedCategory}
                        onSelectCategory={handleCategoryChange}
                        selectedLevels={selectedLevels}
                        onToggleLevel={toggleLevel}
                        selectedFormats={selectedFormats}
                        onToggleFormat={toggleFormat}
                        language={language}
                        onLanguageChange={handleLanguageChange}
                      />
                    </div>
                    <div className="flex shrink-0 items-center gap-3 border-t bg-background px-4 py-3.5">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1 rounded-full"
                        onClick={clearAllFilters}
                      >
                        Limpiar filtros
                      </Button>
                      <Button
                        type="button"
                        className="flex-1 rounded-full"
                        onClick={() => setFilterDrawerOpen(false)}
                      >
                        {loading
                          ? 'Ver resultados'
                          : `Ver ${pagination.total} ${
                              pagination.total === 1 ? 'resultado' : 'resultados'
                            }`}
                      </Button>
                    </div>
                  </SheetContent>
                </Sheet>

                <Button
                  type="button"
                  variant={savedOnly ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setSavedOnly((v) => !v)
                    setPagination((p) => ({ ...p, page: 1 }))
                  }}
                  className="gap-2"
                  aria-pressed={savedOnly}
                >
                  <Bookmark className={`h-4 w-4 ${savedOnly ? 'fill-current' : ''}`} />
                  Guardados
                </Button>
                <div className="flex items-center gap-2 bg-background rounded-lg p-1 border shadow-sm">
                  <span className="text-xs font-medium text-muted-foreground pl-2">
                    Ordenar por:
                  </span>
                  <Select value={sortBy} onValueChange={handleSortChange}>
                    <SelectTrigger className="border-none shadow-none w-auto">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">Más Recientes</SelectItem>
                      <SelectItem value="oldest">Más Antiguos</SelectItem>
                      <SelectItem value="popular">Más Populares</SelectItem>
                      <SelectItem value="alphabetical">Alfabético</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div
                className="mb-6 flex flex-wrap items-center gap-2"
                aria-label="Filtros activos"
              >
                {activeFilterChips.map((chip) => (
                  <Badge
                    key={chip.key}
                    variant="secondary"
                    className="gap-1.5 rounded-full py-1 pl-3 pr-1.5 text-xs font-medium"
                  >
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Quitar filtro ${chip.label}`}
                      className="rounded-full p-0.5 hover:bg-muted-foreground/20 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAllFilters}
                  className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  Limpiar filtros
                </Button>
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <Card key={i} className="overflow-hidden">
                    <Skeleton className="h-40" />
                    <CardContent className="p-4">
                      <Skeleton className="h-3 w-16 mb-2" />
                      <Skeleton className="h-5 w-full mb-2" />
                      <Skeleton className="h-3 w-full mb-4" />
                      <Skeleton className="h-3 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : error ? (
              <div className="py-6">
                <FetchErrorAlert
                  title="No pudimos cargar los recursos"
                  description={error}
                  onRetry={fetchResources}
                />
              </div>
            ) : resources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {resources.map((resource) => (
                  <Link key={resource.id} href={`/library/${resource.slug}`}>
                    <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full group">
                      <div
                        className="aspect-[3/2] bg-contain bg-no-repeat bg-center relative"
                        style={{
                          backgroundImage: resource.thumbnailUrl
                            ? `url('${resource.thumbnailUrl}')`
                            : `url('https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400')`,
                        }}
                      >
                        {resource.accessLevel !== 'PUBLIC' && (
                          <div className="absolute top-2 right-2">
                            {getAccessBadge(resource.accessLevel)}
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                            {resource.category?.name || RESOURCE_TYPE_LABELS[resource.type]}
                          </span>
                          {getTypeIcon(resource.type)}
                        </div>
                        <h3 className="text-base font-bold mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                          {resource.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                          {resource.excerpt || resource.description}
                        </p>
                        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(resource.publishedAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {resource.viewCount}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 px-4 rounded-2xl border bg-muted/20">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                {hasActiveFilters ? (
                  <>
                    <h3 className="text-lg font-semibold mb-2">No se encontraron recursos</h3>
                    <p className="text-muted-foreground mb-4">
                      No hay recursos que coincidan con los filtros seleccionados.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
                      {activeFilterChips.map((chip) => (
                        <Badge
                          key={`empty-${chip.key}`}
                          variant="outline"
                          className="rounded-full px-3 py-1 text-xs"
                        >
                          {chip.label}
                        </Badge>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={clearAllFilters}
                      className="rounded-full px-6"
                    >
                      Limpiar filtros
                    </Button>
                  </>
                ) : (
                  <>
                    <h3 className="text-lg font-semibold mb-2">No hay recursos disponibles</h3>
                    <p className="text-muted-foreground">
                      Aún no se han publicado recursos. ¡Vuelve pronto!
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Pagination */}
            {!error && pagination.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  disabled={pagination.page === 1}
                  onClick={() => handlePageChange(pagination.page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum: number
                  if (pagination.totalPages <= 5) {
                    pageNum = i + 1
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1
                  } else if (pagination.page >= pagination.totalPages - 2) {
                    pageNum = pagination.totalPages - 4 + i
                  } else {
                    pageNum = pagination.page - 2 + i
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={pagination.page === pageNum ? 'default' : 'outline'}
                      size="icon"
                      onClick={() => handlePageChange(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  )
                })}

                {pagination.totalPages > 5 && pagination.page < pagination.totalPages - 2 && (
                  <>
                    <span className="px-2 text-muted-foreground">...</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handlePageChange(pagination.totalPages)}
                    >
                      {pagination.totalPages}
                    </Button>
                  </>
                )}

                <Button
                  variant="outline"
                  size="icon"
                  disabled={pagination.page === pagination.totalPages}
                  onClick={() => handlePageChange(pagination.page + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </section>

          {/* Conversion CTA — non-intrusive, shown after browsing */}
          <section className="mt-16">
            <div className="rounded-2xl border bg-primary/5 p-8 text-center md:p-10">
              <h2 className="text-2xl font-bold md:text-3xl">
                ¿Listo para aprender con un profesor?
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
                Estos recursos son un gran complemento. Para avanzar más rápido, combínalos con
                clases personalizadas en vivo.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/demo">Clase de prueba gratis</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/pricing">Ver planes</Link>
                </Button>
              </div>
            </div>
          </section>
        </main>
      </div>

      <Footer />
    </div>
  )
}
