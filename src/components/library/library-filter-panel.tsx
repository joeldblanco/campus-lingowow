'use client'

import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  BookOpen,
  FileText,
  Video,
  FileIcon,
  Headphones,
  Globe,
  Briefcase,
  Image as ImageIcon,
  BarChart3,
  FileCode,
  ClipboardList,
  List,
  File,
} from 'lucide-react'
import type { LibraryResourceType } from '@prisma/client'
import { cn } from '@/lib/utils'

export interface LibraryFilterCategoryOption {
  id: string
  slug: string
  name: string
  icon: string
}

export const PROFICIENCY_LEVEL_GROUPS = [
  { id: 'A1,A2', label: 'Principiante (A1-A2)' },
  { id: 'B1,B2', label: 'Intermedio (B1-B2)' },
  { id: 'C1,C2', label: 'Avanzado (C1-C2)' },
] as const

export const RESOURCE_FORMATS: { id: LibraryResourceType; label: string; icon: string }[] = [
  { id: 'ARTICLE', label: 'Artículo', icon: 'FileText' },
  { id: 'VIDEO', label: 'Video', icon: 'Video' },
  { id: 'PDF', label: 'PDF', icon: 'FileIcon' },
  { id: 'AUDIO', label: 'Audio', icon: 'Headphones' },
  { id: 'IMAGE', label: 'Imagen', icon: 'ImageIcon' },
  { id: 'INFOGRAPHIC', label: 'Infografía', icon: 'BarChart3' },
]

const IconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  FileText,
  Video,
  FileIcon,
  Headphones,
  ImageIcon,
  BarChart3,
  FileCode,
  ClipboardList,
  List,
  File,
  Globe,
  Briefcase,
}

export interface LibraryFilterPanelProps {
  categories: LibraryFilterCategoryOption[]
  selectedCategory: string
  onSelectCategory: (categoryId: string) => void
  selectedLevels: string[]
  onToggleLevel: (levelId: string) => void
  selectedFormats: LibraryResourceType[]
  onToggleFormat: (formatId: LibraryResourceType) => void
  language: string
  onLanguageChange: (language: string) => void
  className?: string
  showCategorySubtitle?: boolean
}

export function LibraryFilterPanel({
  categories,
  selectedCategory,
  onSelectCategory,
  selectedLevels,
  onToggleLevel,
  selectedFormats,
  onToggleFormat,
  language,
  onLanguageChange,
  className,
  showCategorySubtitle = false,
}: LibraryFilterPanelProps) {
  return (
    <div className={cn('flex flex-col gap-6', className)}>
      {/* Categories */}
      <section className="flex flex-col gap-2.5">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Categorías</h3>
          {showCategorySubtitle && (
            <p className="text-muted-foreground text-xs mt-1">Filtrar recursos por tema</p>
          )}
        </div>
        <nav aria-label="Categorías de recursos" className="flex flex-col gap-1">
          {categories.map((cat) => {
            const Icon = IconMap[cat.icon] || BookOpen
            const isSelected = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                aria-pressed={isSelected}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                  isSelected
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{cat.name}</span>
              </button>
            )
          })}
        </nav>
      </section>

      {/* Proficiency Level */}
      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Nivel de Competencia
        </h3>
        <div className="space-y-3">
          {PROFICIENCY_LEVEL_GROUPS.map((level) => (
            <label
              key={level.id}
              className="flex items-center gap-3 cursor-pointer select-none group"
            >
              <Checkbox
                checked={selectedLevels.includes(level.id)}
                onCheckedChange={() => onToggleLevel(level.id)}
              />
              <span className="text-sm text-foreground group-hover:text-primary transition-colors">
                {level.label}
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Resource Type / Format */}
      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Formato
        </h3>
        <div className="flex flex-wrap gap-2">
          {RESOURCE_FORMATS.map((format) => {
            const Icon = IconMap[format.icon] || File
            const isSelected = selectedFormats.includes(format.id)
            return (
              <button
                key={format.id}
                type="button"
                onClick={() => onToggleFormat(format.id)}
                aria-pressed={isSelected}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                  isSelected
                    ? 'bg-primary/10 text-primary border-primary'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {format.label}
              </button>
            )
          })}
        </div>
      </section>

      {/* Language Selector */}
      <section className="flex flex-col gap-2">
        <Label className="text-sm font-semibold text-foreground">Idioma de Aprendizaje</Label>
        <Select value={language} onValueChange={onLanguageChange}>
          <SelectTrigger className="w-full rounded-xl bg-muted/40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {/* <SelectItem value="es">Español</SelectItem> */}
            <SelectItem value="en">Inglés</SelectItem>
            {/* <SelectItem value="fr">Francés</SelectItem>
            <SelectItem value="de">Alemán</SelectItem>
            <SelectItem value="ja">Japonés</SelectItem> */}
          </SelectContent>
        </Select>
      </section>
    </div>
  )
}
