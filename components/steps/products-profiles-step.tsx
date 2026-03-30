"use client"

import * as React from "react"
import { Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { ProductCatalogBuilder } from "@/components/product-catalog-builder"
import { ProductCatalogWizard } from "@/components/product-catalog-wizard"
import { useKioskForm, type CatalogProduct } from "@/lib/kiosk-form-context"

export function ProductsProfilesStep() {
  const { formData, updateField, setCatalogProducts, setCustomWizardOpen } = useKioskForm()

  const [wizardOpen, setWizardOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<CatalogProduct | null>(null)

  const openWizardForNew = () => {
    setEditingProduct(null)
    setWizardOpen(true)
    setCustomWizardOpen(true)
  }

  const openWizardForEdit = (product: CatalogProduct) => {
    setEditingProduct(product)
    setWizardOpen(true)
    setCustomWizardOpen(true)
  }

  const closeWizard = () => {
    setWizardOpen(false)
    setEditingProduct(null)
    setCustomWizardOpen(false)
  }

  const handleWizardComplete = (completed: CatalogProduct) => {
    const existing = formData.catalogProducts
    if (editingProduct) {
      setCatalogProducts(
        existing.map((p) => (p.id === completed.id ? completed : p))
      )
    } else {
      setCatalogProducts([...existing, completed])
    }
    closeWizard()
  }

  if (wizardOpen) {
    return (
      <ProductCatalogWizard
        initialProduct={editingProduct ?? undefined}
        onComplete={handleWizardComplete}
        onCancel={closeWizard}
      />
    )
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Products & Profiles</h3>
        <p className="text-sm text-muted-foreground">
          Define sample products and the number of customer profiles for your demo environment.
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="size-4 text-muted-foreground" />
          <Label htmlFor="profile-count" className="text-sm font-medium">
            Sample profiles
          </Label>
        </div>
        <div className="flex items-center gap-3">
          <Input
            id="profile-count"
            type="number"
            min={1}
            max={10000}
            value={formData.profileCount}
            onChange={(e) => {
              const val = parseInt(e.target.value, 10)
              if (!isNaN(val) && val > 0) {
                updateField("profileCount", val)
              }
            }}
            className="h-9 text-sm bg-muted/30 w-28"
          />
          <span className="text-sm text-muted-foreground">
            customer profiles will be generated
          </span>
        </div>
      </div>

      <Separator />

      <ProductCatalogBuilder
        onAdd={openWizardForNew}
        onEdit={openWizardForEdit}
      />
    </div>
  )
}
