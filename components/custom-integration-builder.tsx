"use client"

import {
  Plus,
  Trash2,
  Pencil,
  Puzzle,
  Settings,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  useKioskForm,
  type CustomIntegration,
} from "@/lib/kiosk-form-context"

function IntegrationCard({
  integration,
  onEdit,
  onRemove,
}: {
  integration: CustomIntegration
  onEdit: () => void
  onRemove: () => void
}) {
  const metricNames = integration.metrics.map((m) => m.name).filter(Boolean)

  return (
    <div className="rounded-lg border border-border bg-muted/10 overflow-hidden group">
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <Puzzle className="size-4 text-muted-foreground shrink-0" />
        <span className="text-sm font-semibold flex-1 truncate">
          {integration.name || "Unnamed"}
        </span>
        <Badge variant="secondary" className="text-xs px-1.5 py-0 shrink-0">
          {integration.metrics.length} metrics
        </Badge>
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

      {/* Sequence preview */}
      {metricNames.length > 0 && (
        <div className="px-3 pb-2.5 flex flex-wrap items-center gap-1.5">
          {metricNames.map((name, i) => (
            <span key={i} className="flex items-center gap-1 text-sm text-muted-foreground">
              <Settings className="size-3 shrink-0" />
              {name}
              {i < metricNames.length - 1 && (
                <ArrowRight className="size-3 text-muted-foreground/40 shrink-0" />
              )}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

interface CustomIntegrationBuilderProps {
  onAdd: () => void
  onEdit: (integration: CustomIntegration) => void
}

export function CustomIntegrationBuilder({
  onAdd,
  onEdit,
}: CustomIntegrationBuilderProps) {
  const { formData, setCustomIntegrations } = useKioskForm()
  const integrations = formData.customIntegrations

  const removeIntegration = (id: string) => {
    setCustomIntegrations(integrations.filter((i) => i.id !== id))
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium flex items-center gap-1.5">
          <Puzzle className="size-3.5 text-muted-foreground" />
          Custom Integrations
        </Label>
        <Badge
          variant="outline"
          className="text-xs px-1.5 py-0 text-muted-foreground"
        >
          {integrations.length} added
        </Badge>
      </div>

      {integrations.length === 0 && (
        <div className="rounded-lg border border-dashed border-border/60 bg-muted/5 px-4 py-6 text-center space-y-2">
          <Puzzle className="size-8 text-muted-foreground/30 mx-auto" />
          <p className="text-sm text-muted-foreground">
            Define custom integrations with metrics and metadata to include in
            your demo environment.
          </p>
        </div>
      )}

      {integrations.length > 0 && (
        <div className="space-y-2">
          {integrations.map((integration) => (
            <IntegrationCard
              key={integration.id}
              integration={integration}
              onEdit={() => onEdit(integration)}
              onRemove={() => removeIntegration(integration.id)}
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
        Add custom integration
      </Button>
    </div>
  )
}
