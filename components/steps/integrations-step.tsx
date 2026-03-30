"use client"

import * as React from "react"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { CustomIntegrationBuilder } from "@/components/custom-integration-builder"
import { CustomIntegrationWizard } from "@/components/custom-integration-wizard"
import { Settings } from "lucide-react"
import { getVertical, type PresetIntegration } from "@/lib/verticals"
import { useKioskForm, type CustomIntegration } from "@/lib/kiosk-form-context"

function RequiredLabel({ children }: { children: React.ReactNode }) {
  return (
    <Label className="text-sm font-medium">
      {children} <span className="text-destructive">*</span>
    </Label>
  )
}

function PresetIntegrationControl({
  integration,
  onCustomSelected,
}: {
  integration: PresetIntegration
  onCustomSelected?: () => void
}) {
  const { formData, updateIntegration } = useKioskForm()

  if (integration.type === "radio" && integration.options) {
    const currentValue = formData.integrations[integration.id] as string | undefined
    return (
      <div className="space-y-2">
        {integration.required ? (
          <RequiredLabel>{integration.label}</RequiredLabel>
        ) : (
          <Label className="text-sm font-medium">{integration.label}</Label>
        )}
        <RadioGroup
          value={currentValue ?? integration.defaultValue}
          onValueChange={(val) => {
            updateIntegration(integration.id, val)
            if (val === "custom" && onCustomSelected) {
              onCustomSelected()
            }
          }}
          className="grid grid-cols-2 gap-2"
        >
          {integration.options.map((option) => (
            <div key={option.value} className="flex items-center space-x-2">
              <RadioGroupItem
                value={option.value}
                id={`${integration.id}-${option.value}`}
              />
              <Label
                htmlFor={`${integration.id}-${option.value}`}
                className="text-sm font-normal cursor-pointer"
              >
                {option.label}
              </Label>
            </div>
          ))}
          {integration.required && (
            <div key="custom" className="flex items-center space-x-2">
              <RadioGroupItem
                value="custom"
                id={`${integration.id}-custom`}
              />
              <Label
                htmlFor={`${integration.id}-custom`}
                className="text-sm font-normal cursor-pointer text-muted-foreground italic flex items-center gap-1.5"
              >
                <Settings className="size-3" />
                Custom
              </Label>
            </div>
          )}
        </RadioGroup>
      </div>
    )
  }

  const checked = formData.integrations[integration.id] as boolean | undefined
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Switch
          checked={checked ?? integration.defaultEnabled ?? false}
          onCheckedChange={(val) => updateIntegration(integration.id, val)}
          id={integration.id}
        />
        <Label htmlFor={integration.id} className="text-sm font-medium cursor-pointer">
          {integration.label}
        </Label>
      </div>
      {integration.provider && (
        <span className="text-sm text-muted-foreground">{integration.provider}</span>
      )}
    </div>
  )
}

export function IntegrationsStep() {
  const { formData, setCustomIntegrations, setCustomWizardOpen } = useKioskForm()
  const vertical = getVertical(formData.verticalId)

  const [wizardOpen, setWizardOpen] = React.useState(false)
  const [editingIntegration, setEditingIntegration] =
    React.useState<CustomIntegration | null>(null)

  const openWizardForNew = () => {
    setEditingIntegration(null)
    setWizardOpen(true)
    setCustomWizardOpen(true)
  }

  const openWizardForEdit = (integration: CustomIntegration) => {
    setEditingIntegration(integration)
    setWizardOpen(true)
    setCustomWizardOpen(true)
  }

  const closeWizard = () => {
    setWizardOpen(false)
    setEditingIntegration(null)
    setCustomWizardOpen(false)
  }

  const handleWizardComplete = (completed: CustomIntegration) => {
    const existing = formData.customIntegrations
    if (editingIntegration) {
      setCustomIntegrations(
        existing.map((i) => (i.id === completed.id ? completed : i))
      )
    } else {
      setCustomIntegrations([...existing, completed])
    }
    closeWizard()
  }

  if (wizardOpen) {
    return (
      <CustomIntegrationWizard
        initialIntegration={editingIntegration ?? undefined}
        onComplete={handleWizardComplete}
        onCancel={closeWizard}
      />
    )
  }

  const hasPresets = vertical.presetIntegrations.length > 0

  return (
    <div className="space-y-5">
      {hasPresets && (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold">Preset Integrations</h3>
            <p className="text-sm text-muted-foreground">
              Standard integrations for {vertical.label.toLowerCase()} businesses.
            </p>
          </div>
          {vertical.presetIntegrations.map((integration) => (
            <PresetIntegrationControl
              key={integration.id}
              integration={integration}
              onCustomSelected={() => {
                if (formData.customIntegrations.length === 0) {
                  openWizardForNew()
                }
              }}
            />
          ))}
        </div>
      )}
      {hasPresets && <Separator />}
      {!hasPresets && (
        <div className="rounded-lg border border-border bg-muted/30 px-4 py-3 space-y-1">
          <p className="text-sm font-medium">Custom integration required</p>
          <p className="text-sm text-muted-foreground">
            Klaviyo needs at least one conversion-driving integration to
            attribute revenue. Define a custom integration below with the
            transactional events your demo environment will use.
          </p>
        </div>
      )}
      <CustomIntegrationBuilder
        onAdd={openWizardForNew}
        onEdit={openWizardForEdit}
      />
    </div>
  )
}
