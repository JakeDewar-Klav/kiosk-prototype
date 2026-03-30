"use client"

import { Check, Package, DollarSign, Pencil, AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { getVertical } from "@/lib/verticals"
import { useKioskForm } from "@/lib/kiosk-form-context"

function ReviewSection({
  title,
  onEdit,
  children,
}: {
  title: string
  onEdit?: () => void
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
          {title}
        </h4>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted/50"
            title={`Edit ${title.toLowerCase()}`}
          >
            <Pencil className="size-3" />
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-dashed border-border/60 bg-muted/5 px-3 py-3">
      <p className="text-sm text-muted-foreground italic">{message}</p>
    </div>
  )
}

function ReviewRow({
  label,
  value,
}: {
  label: string
  value: string | boolean | undefined
}) {
  const displayValue =
    typeof value === "boolean"
      ? value
        ? "Enabled"
        : "Disabled"
      : value || "—"

  return (
    <div className="flex items-start justify-between gap-2 py-1">
      <span className="text-sm text-muted-foreground shrink-0">{label}</span>
      <span className="text-sm text-foreground text-right">{displayValue}</span>
    </div>
  )
}

export function ReviewStep() {
  const { formData, setCurrentStep, integrationsValid } = useKioskForm()
  const vertical = getVertical(formData.verticalId)
  const Icon = vertical.icon

  const hasPresetIntegrations = vertical.presetIntegrations.length > 0
  const hasCustomIntegrations = formData.customIntegrations.length > 0
  const hasProducts = formData.catalogProducts.length > 0
  const hasCompanyInfo = !!(
    formData.companyName ||
    formData.businessType ||
    formData.companyDomain ||
    formData.companyDescription ||
    formData.targetAudience ||
    formData.brandVoice
  )

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Review Configuration</h3>
        <p className="text-sm text-muted-foreground">
          Verify your settings before creating the demo environment.
        </p>
      </div>

      {!integrationsValid && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 flex items-start gap-2">
          <AlertTriangle className="size-4 text-destructive shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-destructive">No event sources configured</p>
            <p className="text-xs text-muted-foreground">
              At least one integration is required to generate events for the demo.{" "}
              <button
                onClick={() => setCurrentStep(3)}
                className="text-primary hover:underline font-medium"
              >
                Add integrations &rarr;
              </button>
            </p>
          </div>
        </div>
      )}

      <ReviewSection title="Industry" onEdit={() => setCurrentStep(0)}>
        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/10 px-3 py-2">
          <Icon className="size-4 text-primary" />
          <span className="text-sm font-medium">{vertical.label}</span>
          <Check className="size-3 text-primary ml-auto" />
        </div>
      </ReviewSection>

      <ReviewSection title="Company & Brand" onEdit={() => setCurrentStep(1)}>
        {hasCompanyInfo ? (
          <div className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1">
            <ReviewRow label="Company" value={formData.companyName} />
            <ReviewRow label="Type" value={formData.businessType} />
            <ReviewRow label="Domain" value={formData.companyDomain} />
            <ReviewRow label="Description" value={formData.companyDescription} />
            <ReviewRow label="Audience" value={formData.targetAudience} />
            <ReviewRow label="Brand voice" value={formData.brandVoice} />
          </div>
        ) : (
          <EmptyState message="No company or brand details provided yet." />
        )}
      </ReviewSection>

      <ReviewSection title="Products & Profiles" onEdit={() => setCurrentStep(2)}>
        <div className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1">
          <ReviewRow label="Sample profiles" value={String(formData.profileCount)} />
          <ReviewRow label="Catalog products" value={String(formData.catalogProducts.length)} />
        </div>
        {hasProducts && (
          <div className="space-y-2 mt-2">
            {formData.catalogProducts.map((product) => (
              <div
                key={product.id}
                className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1"
              >
                <div className="flex items-center gap-2">
                  <Package className="size-3.5 text-muted-foreground shrink-0" />
                  <span className="text-sm font-medium flex-1 truncate">
                    {product.name || "Unnamed"}
                  </span>
                  {product.price && (
                    <span className="text-xs text-muted-foreground font-mono flex items-center gap-0.5">
                      <DollarSign className="size-3" />
                      {product.price}
                    </span>
                  )}
                  {product.category && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {product.category}
                    </Badge>
                  )}
                  {product.attributes.length > 0 && (
                    <Badge variant="outline" className="text-[10px] px-1.5 py-0 text-muted-foreground">
                      {product.attributes.length} attrs
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </ReviewSection>

      <ReviewSection title="Integrations" onEdit={() => setCurrentStep(3)}>
        {hasPresetIntegrations ? (
          <div className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1">
            {vertical.presetIntegrations.map((preset) => {
              const val = formData.integrations[preset.id]
              let display: string
              if (preset.type === "radio" && preset.options) {
                const match = preset.options.find((o) => o.value === val)
                display = match?.label ?? String(val)
              } else {
                display = val ? "Enabled" : "Disabled"
              }
              return (
                <ReviewRow key={preset.id} label={preset.label} value={display} />
              )
            })}
          </div>
        ) : (
          <EmptyState message="No preset integrations available for this vertical." />
        )}
      </ReviewSection>

      <ReviewSection title="Custom Integrations" onEdit={() => setCurrentStep(3)}>
        {hasCustomIntegrations ? (
          <div className="space-y-2">
            {formData.customIntegrations.map((ci) => (
              <div
                key={ci.id}
                className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {ci.name || "Unnamed"}
                  </span>
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    {ci.metrics.length} metrics
                  </Badge>
                </div>
                {ci.metrics.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    {ci.metrics.map((m, i) => (
                      <span key={m.id} className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span className="font-mono text-[10px] text-muted-foreground/50">
                          {i + 1}.
                        </span>
                        {m.name}
                        {m.metadataFields.length > 0 && (
                          <span className="text-muted-foreground/40">
                            ({m.metadataFields.length})
                          </span>
                        )}
                        {i < ci.metrics.length - 1 && (
                          <span className="text-muted-foreground/30 mx-0.5">&rarr;</span>
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="No custom integrations configured." />
        )}
      </ReviewSection>
    </div>
  )
}
