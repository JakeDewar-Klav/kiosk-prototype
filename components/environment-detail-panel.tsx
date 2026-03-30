"use client"

import {
  ExternalLink,
  Check,
  Package,
  DollarSign,
  Clock,
  Copy,
  Globe,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { getVertical } from "@/lib/verticals"
import type { MockEnvironment } from "@/lib/mock-environments"

function StatusBadge({ status }: { status: "provisioning" | "ready" }) {
  if (status === "provisioning") {
    return (
      <Badge className="bg-info text-info-foreground border-info-foreground/20 hover:bg-info/80 text-xs px-2 py-0.5">
        provisioning
      </Badge>
    )
  }
  return (
    <Badge className="bg-success text-success-foreground border-success-foreground/20 hover:bg-success/80 text-xs px-2 py-0.5">
      ready
    </Badge>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
        {title}
      </h4>
      {children}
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

export function EnvironmentDetailPanel({ env }: { env: MockEnvironment }) {
  const { formData } = env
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
    <div className="flex flex-1 flex-col h-full min-h-0">
      {/* Header */}
      <header className="shrink-0 border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-lg bg-primary/10">
              <Icon className="size-5 text-primary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold">{env.name}</h2>
                <StatusBadge status={env.status} />
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="size-3" />
                  {env.expires}
                </span>
                <span className="text-xs text-muted-foreground">
                  Created {env.createdAt}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-sm"
              onClick={() => navigator.clipboard.writeText(env.url)}
            >
              <Copy className="size-3 mr-1.5" />
              Copy URL
            </Button>
            <Button
              size="sm"
              className="h-8 text-sm"
              onClick={() => window.open(env.url, "_blank")}
              disabled={env.status === "provisioning"}
            >
              <ExternalLink className="size-3 mr-1.5" />
              Open Environment
            </Button>
          </div>
        </div>

        {/* URL bar */}
        <div className="mt-3 flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2">
          <Globe className="size-3.5 text-muted-foreground shrink-0" />
          <span className="text-sm text-muted-foreground font-mono truncate">
            {env.url}
          </span>
        </div>
      </header>

      {/* Body */}
      <ScrollArea className="flex-1 overflow-hidden">
        <div className="px-6 py-5 space-y-5 max-w-2xl">
          <Section title="Industry">
            <div className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/10 px-3 py-2">
              <Icon className="size-4 text-primary" />
              <span className="text-sm font-medium">{vertical.label}</span>
              <Check className="size-3 text-primary ml-auto" />
            </div>
          </Section>

          <Separator />

          <Section title="Company & Brand">
            {hasCompanyInfo ? (
              <div className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1">
                <ReviewRow label="Company" value={formData.companyName} />
                <ReviewRow label="Type" value={formData.businessType} />
                <ReviewRow label="Domain" value={formData.companyDomain} />
                <ReviewRow
                  label="Description"
                  value={formData.companyDescription}
                />
                <ReviewRow label="Audience" value={formData.targetAudience} />
                <ReviewRow label="Brand voice" value={formData.brandVoice} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No company details provided.
              </p>
            )}
          </Section>

          <Separator />

          <Section title="Products & Profiles">
            <div className="rounded-md border border-border/60 bg-muted/10 px-3 py-2 space-y-1">
              <ReviewRow
                label="Sample profiles"
                value={String(formData.profileCount)}
              />
              <ReviewRow
                label="Catalog products"
                value={String(formData.catalogProducts.length)}
              />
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
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {product.category}
                        </Badge>
                      )}
                      {product.attributes.length > 0 && (
                        <Badge
                          variant="outline"
                          className="text-[10px] px-1.5 py-0 text-muted-foreground"
                        >
                          {product.attributes.length} attrs
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Separator />

          <Section title="Integrations">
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
                    <ReviewRow
                      key={preset.id}
                      label={preset.label}
                      value={display}
                    />
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No preset integrations for this vertical.
              </p>
            )}
          </Section>

          {hasCustomIntegrations && (
            <>
              <Separator />
              <Section title="Custom Integrations">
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
                        <Badge
                          variant="secondary"
                          className="text-[10px] px-1.5 py-0"
                        >
                          {ci.metrics.length} metrics
                        </Badge>
                      </div>
                      {ci.metrics.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1">
                          {ci.metrics.map((m, i) => (
                            <span
                              key={m.id}
                              className="flex items-center gap-1 text-xs text-muted-foreground"
                            >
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
                                <span className="text-muted-foreground/30 mx-0.5">
                                  &rarr;
                                </span>
                              )}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Section>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
