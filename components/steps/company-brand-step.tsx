"use client"

import { Sparkles } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getVertical } from "@/lib/verticals"
import { useKioskForm, type FieldSource } from "@/lib/kiosk-form-context"

function RequiredLabel({ children }: { children: React.ReactNode }) {
  return (
    <Label className="text-sm font-medium">
      {children} <span className="text-destructive">*</span>
    </Label>
  )
}

function FieldWrapper({
  source,
  children,
}: {
  source?: FieldSource
  children: React.ReactNode
}) {
  if (source !== "chat") return <>{children}</>
  return (
    <div className="relative rounded-md ring-1 ring-primary/25 transition-all">
      {children}
      <Sparkles className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3 text-primary/60 pointer-events-none" />
    </div>
  )
}

export function CompanyBrandStep() {
  const { formData, updateField, fieldSources } = useKioskForm()
  const vertical = getVertical(formData.verticalId)
  const p = vertical.placeholders

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Company & Brand Details</h3>
        <p className="text-sm text-muted-foreground">
          Tell us about your business. Fields marked with * are required.
        </p>
      </div>

      <div className="space-y-1.5">
        <RequiredLabel>Company name</RequiredLabel>
        <FieldWrapper source={fieldSources.companyName}>
          <Input
            placeholder={p.companyName}
            value={formData.companyName}
            onChange={(e) => updateField("companyName", e.target.value)}
            className="h-9 text-sm bg-muted/30"
          />
        </FieldWrapper>
      </div>

      <div className="space-y-1.5">
        <RequiredLabel>Business type</RequiredLabel>
        <FieldWrapper source={fieldSources.businessType}>
          <Input
            placeholder={p.businessType}
            value={formData.businessType}
            onChange={(e) => updateField("businessType", e.target.value)}
            className="h-9 text-sm bg-muted/30"
          />
        </FieldWrapper>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Company domain</Label>
        <FieldWrapper source={fieldSources.companyDomain}>
          <Input
            placeholder={p.companyDomain}
            value={formData.companyDomain}
            onChange={(e) => updateField("companyDomain", e.target.value)}
            className="h-9 text-sm bg-muted/30"
          />
        </FieldWrapper>
      </div>

      <div className="space-y-1.5">
        <RequiredLabel>Company description</RequiredLabel>
        <FieldWrapper source={fieldSources.companyDescription}>
          <textarea
            placeholder={p.companyDescription}
            value={formData.companyDescription}
            onChange={(e) => updateField("companyDescription", e.target.value)}
            className="flex w-full rounded-md border border-input bg-muted/30 px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring min-h-[80px] resize-none"
          />
        </FieldWrapper>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Target audience</Label>
        <FieldWrapper source={fieldSources.targetAudience}>
          <Input
            placeholder={p.targetAudience}
            value={formData.targetAudience}
            onChange={(e) => updateField("targetAudience", e.target.value)}
            className="h-9 text-sm bg-muted/30"
          />
        </FieldWrapper>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Brand voice</Label>
        <FieldWrapper source={fieldSources.brandVoice}>
          <Input
            placeholder={p.brandVoice}
            value={formData.brandVoice}
            onChange={(e) => updateField("brandVoice", e.target.value)}
            className="h-9 text-sm bg-muted/30"
          />
        </FieldWrapper>
      </div>
    </div>
  )
}
