"use client"

import * as React from "react"
import {
  ChevronLeft,
  ArrowRight,
  Check,
  Plus,
  X,
  Package,
  FileText,
  Tags,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import type {
  CatalogProduct,
  CatalogProductAttribute,
} from "@/lib/kiosk-form-context"

function generateId() {
  return Math.random().toString(36).substring(2, 9)
}

const SUB_STEPS = [
  { label: "Basics", icon: Package },
  { label: "Details", icon: FileText },
  { label: "Properties", icon: Tags },
] as const

function SubStepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1 px-1">
      {SUB_STEPS.map((step, i) => {
        const Icon = step.icon
        const isActive = i === current
        const isDone = i < current
        return (
          <React.Fragment key={step.label}>
            {i > 0 && (
              <div
                className={`h-px flex-1 transition-colors ${
                  isDone ? "bg-interactive/30" : "bg-border"
                }`}
              />
            )}
            <div
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                isActive
                  ? "bg-interactive/10 text-interactive ring-1 ring-interactive/15"
                  : isDone
                    ? "text-interactive/60"
                    : "text-muted-foreground/50"
              }`}
            >
              {isDone ? (
                <Check className="size-3" />
              ) : (
                <Icon className="size-3" />
              )}
              <span className="hidden sm:inline">{step.label}</span>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )
}

// -- Sub-step 0: Basics --

function BasicsStep({
  draft,
  onChange,
}: {
  draft: CatalogProduct
  onChange: (updates: Partial<CatalogProduct>) => void
}) {
  const nameRef = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    nameRef.current?.focus()
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center justify-center pt-4 pb-2 space-y-3">
        <div className="flex items-center justify-center size-12 rounded-2xl bg-muted">
          <Package className="size-6 text-muted-foreground" />
        </div>
        <div className="text-center space-y-1">
          <h3 className="text-base font-semibold">Add a product</h3>
          <p className="text-sm text-muted-foreground">
            Start with the basics — name, price, and category.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">
            Product name <span className="text-destructive">*</span>
          </Label>
          <Input
            ref={nameRef}
            placeholder="e.g., Classic Tee, Margherita Pizza"
            value={draft.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="h-9 text-sm bg-muted/30"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Price</Label>
            <Input
              placeholder="29.99"
              value={draft.price}
              onChange={(e) => onChange({ price: e.target.value })}
              className="h-9 text-sm bg-muted/30"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Category</Label>
            <Input
              placeholder="e.g., Apparel, Food"
              value={draft.category}
              onChange={(e) => onChange({ category: e.target.value })}
              className="h-9 text-sm bg-muted/30"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// -- Sub-step 1: Details --

function DetailsStep({
  draft,
  onChange,
}: {
  draft: CatalogProduct
  onChange: (updates: Partial<CatalogProduct>) => void
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Product details</h3>
        <p className="text-sm text-muted-foreground">
          Add a description, SKU, and image URL for richer demo data.
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Description</Label>
          <textarea
            placeholder="A short product description..."
            value={draft.description}
            onChange={(e) => onChange({ description: e.target.value })}
            className="flex w-full rounded-md border border-input bg-muted/30 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[80px] resize-none"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">SKU</Label>
          <Input
            placeholder="e.g., SKU-1234"
            value={draft.sku}
            onChange={(e) => onChange({ sku: e.target.value })}
            className="h-9 text-sm bg-muted/30"
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Image URL</Label>
          <Input
            placeholder="https://example.com/product.jpg"
            value={draft.imageUrl}
            onChange={(e) => onChange({ imageUrl: e.target.value })}
            className="h-9 text-sm bg-muted/30"
          />
        </div>
      </div>
    </div>
  )
}

// -- Sub-step 2: Properties --

function PropertiesStep({
  attributes,
  onAdd,
  onRemove,
}: {
  attributes: CatalogProductAttribute[]
  onAdd: (key: string, value: string) => void
  onRemove: (id: string) => void
}) {
  const [keyInput, setKeyInput] = React.useState("")
  const [valueInput, setValueInput] = React.useState("")
  const keyRef = React.useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    const trimmedKey = keyInput.trim()
    if (!trimmedKey) return
    onAdd(trimmedKey, valueInput.trim())
    setKeyInput("")
    setValueInput("")
    keyRef.current?.focus()
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Custom properties</h3>
        <p className="text-sm text-muted-foreground">
          Add key-value attributes for additional product metadata.
        </p>
      </div>

      <div className="rounded-md border border-border bg-muted/5 overflow-hidden">
        {attributes.length > 0 && (
          <div className="divide-y divide-border/50">
            {attributes.map((attr) => (
              <div
                key={attr.id}
                className="flex items-center gap-2.5 px-3 py-2 group"
              >
                <span className="text-sm font-mono text-muted-foreground shrink-0 w-28 truncate">
                  {attr.key}
                </span>
                <span className="text-muted-foreground/40 text-sm shrink-0">:</span>
                <span className="text-sm text-foreground truncate flex-1">
                  {attr.value || <span className="text-muted-foreground/50 italic">empty</span>}
                </span>
                <button
                  onClick={() => onRemove(attr.id)}
                  className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className={`px-3 py-2 flex gap-2 ${attributes.length > 0 ? "border-t border-dashed border-border/50" : ""}`}>
          <Input
            ref={keyRef}
            placeholder="Key, e.g. color"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleAdd()
              }
            }}
            className="h-8 text-sm bg-muted/30 border border-border/60 rounded-md px-2 flex-1"
          />
          <Input
            placeholder="Value, e.g. Navy"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleAdd()
              }
            }}
            className="h-8 text-sm bg-muted/30 border border-border/60 rounded-md px-2 flex-1"
          />
          <Button
            size="sm"
            variant="outline"
            onClick={handleAdd}
            disabled={!keyInput.trim()}
            className="h-8 px-3 text-sm"
          >
            <Plus className="size-3.5 mr-1" />
            Add
          </Button>
        </div>
      </div>

      {attributes.length === 0 && (
        <p className="text-xs text-muted-foreground text-center">
          Properties are optional. You can skip this step.
        </p>
      )}
    </div>
  )
}

// -- Main Wizard --

interface ProductCatalogWizardProps {
  initialProduct?: CatalogProduct
  onComplete: (product: CatalogProduct) => void
  onCancel: () => void
}

export function ProductCatalogWizard({
  initialProduct,
  onComplete,
  onCancel,
}: ProductCatalogWizardProps) {
  const [subStep, setSubStep] = React.useState(0)
  const [draft, setDraft] = React.useState<CatalogProduct>(() =>
    initialProduct
      ? structuredClone(initialProduct)
      : {
          id: generateId(),
          name: "",
          price: "",
          category: "",
          description: "",
          sku: "",
          imageUrl: "",
          attributes: [],
        }
  )

  const isFirstSub = subStep === 0
  const isLastSub = subStep === SUB_STEPS.length - 1

  const canAdvance = () => {
    if (subStep === 0) return draft.name.trim().length > 0
    return true
  }

  const handleNext = () => {
    if (isLastSub) {
      onComplete(draft)
    } else {
      setSubStep((s) => s + 1)
    }
  }

  const handleBack = () => {
    if (isFirstSub) {
      onCancel()
    } else {
      setSubStep((s) => s - 1)
    }
  }

  const updateDraft = (updates: Partial<CatalogProduct>) => {
    setDraft((prev) => ({ ...prev, ...updates }))
  }

  const addAttribute = (key: string, value: string) => {
    setDraft((prev) => ({
      ...prev,
      attributes: [
        ...prev.attributes,
        { id: generateId(), key, value },
      ],
    }))
  }

  const removeAttribute = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      attributes: prev.attributes.filter((a) => a.id !== id),
    }))
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Sub-wizard header */}
      <div className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            {initialProduct ? "Edit" : "New"} Product
          </p>
          <button
            onClick={onCancel}
            className="text-muted-foreground/50 hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>
        <SubStepIndicator current={subStep} />
      </div>

      {/* Sub-step content */}
      <div
        key={subStep}
        className="flex-1 animate-in fade-in slide-in-from-right-2 duration-200"
      >
        {subStep === 0 && (
          <BasicsStep draft={draft} onChange={updateDraft} />
        )}
        {subStep === 1 && (
          <DetailsStep draft={draft} onChange={updateDraft} />
        )}
        {subStep === 2 && (
          <PropertiesStep
            attributes={draft.attributes}
            onAdd={addAttribute}
            onRemove={removeAttribute}
          />
        )}
      </div>

      {/* Sub-wizard footer */}
      <div className="border-t border-border pt-3 mt-auto flex items-center gap-2">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="h-9 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4 mr-1" />
          {isFirstSub ? "Cancel" : "Back"}
        </Button>
        <div className="flex-1" />
        <Button
          onClick={handleNext}
          disabled={!canAdvance()}
          className="h-9 text-sm"
        >
          {isLastSub ? (
            <>
              <Check className="size-4 mr-1" />
              Done
            </>
          ) : (
            <>
              {SUB_STEPS[subStep + 1].label}
              <ArrowRight className="size-4 ml-1.5" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
