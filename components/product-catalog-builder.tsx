"use client"

import {
  Plus,
  Trash2,
  Pencil,
  Package,
  DollarSign,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  useKioskForm,
  type CatalogProduct,
} from "@/lib/kiosk-form-context"

function ProductCard({
  product,
  onEdit,
  onRemove,
}: {
  product: CatalogProduct
  onEdit: () => void
  onRemove: () => void
}) {
  return (
    <div className="rounded-lg border border-border bg-muted/10 overflow-hidden group">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Package className="size-4 text-muted-foreground shrink-0" />
        <span className="text-sm font-semibold flex-1 truncate">
          {product.name || "Unnamed"}
        </span>
        {product.price && (
          <span className="text-xs text-muted-foreground font-mono flex items-center gap-0.5 shrink-0">
            <DollarSign className="size-3" />
            {product.price}
          </span>
        )}
        {product.category && (
          <Badge variant="secondary" className="text-xs px-1.5 py-0 shrink-0">
            {product.category}
          </Badge>
        )}
        {product.attributes.length > 0 && (
          <Badge variant="outline" className="text-xs px-1.5 py-0 shrink-0 text-muted-foreground">
            {product.attributes.length} attrs
          </Badge>
        )}
        <button
          onClick={onEdit}
          className="text-muted-foreground/50 hover:text-foreground transition-colors shrink-0 opacity-0 group-hover:opacity-100"
        >
          <Pencil className="size-3.5" />
        </button>
        <button
          onClick={onRemove}
          className="text-muted-foreground/50 hover:text-destructive transition-colors shrink-0 opacity-0 group-hover:opacity-100"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>

      {product.description && (
        <div className="px-3 pb-2.5">
          <p className="text-xs text-muted-foreground line-clamp-1">
            {product.description}
          </p>
        </div>
      )}
    </div>
  )
}

interface ProductCatalogBuilderProps {
  onAdd: () => void
  onEdit: (product: CatalogProduct) => void
}

export function ProductCatalogBuilder({
  onAdd,
  onEdit,
}: ProductCatalogBuilderProps) {
  const { formData, setCatalogProducts } = useKioskForm()
  const products = formData.catalogProducts

  const removeProduct = (id: string) => {
    setCatalogProducts(products.filter((p) => p.id !== id))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium flex items-center gap-1.5">
          <Package className="size-3.5 text-muted-foreground" />
          Product Catalog
        </Label>
        <Badge
          variant="outline"
          className="text-xs px-1.5 py-0 text-muted-foreground"
        >
          {products.length} added
        </Badge>
      </div>

      {products.length === 0 && (
        <div className="rounded-lg border border-dashed border-border/60 bg-muted/5 px-4 py-6 text-center space-y-2">
          <Package className="size-8 text-muted-foreground/30 mx-auto" />
          <p className="text-sm text-muted-foreground">
            Add products to populate your demo environment&apos;s catalog.
          </p>
        </div>
      )}

      {products.length > 0 && (
        <div className="space-y-2">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={() => onEdit(product)}
              onRemove={() => removeProduct(product.id)}
            />
          ))}
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        onClick={onAdd}
        className="h-9 text-sm w-full border-dashed text-muted-foreground hover:text-foreground hover:bg-muted hover:border-border"
      >
        <Plus className="size-3.5 mr-1.5" />
        Add product
      </Button>
    </div>
  )
}
