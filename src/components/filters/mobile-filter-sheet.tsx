'use client'

import { Button } from '@/components/ui/button'
import { SlidersHorizontal } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { FilterSidebar } from '@/components/filters/filter-sidebar'

export function MobileFilterSheet() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="md:hidden h-9 gap-2 rounded-full border-slate-200 bg-white text-slate-700"
          aria-label="Abrir filtros"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span>Filtros</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[350px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filtros</SheetTitle>
          <SheetDescription className="sr-only">
            Filtra los productos por precio, nivel, categoría y etiquetas
          </SheetDescription>
        </SheetHeader>
        <div className="px-4 py-4">
          <FilterSidebar />
        </div>
      </SheetContent>
    </Sheet>
  )
}
