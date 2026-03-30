"use client"

import * as React from "react"
import { defaultVerticalId, getVertical } from "@/lib/verticals"

export type MetadataFieldType = "string" | "number" | "currency" | "boolean"

export interface CustomMetadataField {
  id: string
  key: string
  dataType: MetadataFieldType
  exampleValue: string
}

export type MetricBucket = "browse" | "intent" | "conversion"

export interface CustomMetric {
  id: string
  name: string
  bucket?: MetricBucket
  metadataFields: CustomMetadataField[]
}

export interface CustomIntegration {
  id: string
  name: string
  metrics: CustomMetric[]
}

export interface CatalogProductAttribute {
  id: string
  key: string
  value: string
}

export interface CatalogProduct {
  id: string
  name: string
  price: string
  category: string
  description: string
  sku: string
  imageUrl: string
  attributes: CatalogProductAttribute[]
}

export interface KioskFormData {
  verticalId: string
  integrations: Record<string, string | boolean>
  customIntegrations: CustomIntegration[]
  catalogProducts: CatalogProduct[]
  profileCount: number
  companyName: string
  businessType: string
  companyDomain: string
  companyDescription: string
  targetAudience: string
  brandVoice: string
}

export type FieldSource = "chat" | "manual"

export interface ChatProductData {
  name: string
  price: string
  category: string
  description?: string
  sku?: string
}

export interface ChatFormData {
  verticalId?: string
  companyName?: string
  businessType?: string
  companyDomain?: string
  companyDescription?: string
  targetAudience?: string
  brandVoice?: string
  catalogProducts?: ChatProductData[]
  integrations?: Record<string, string | boolean>
  profileCount?: number
}

export const STEP_COUNT = 5
export const STEP_LABELS = [
  "Industry",
  "Company & Brand",
  "Products & Profiles",
  "Integrations",
  "Review & Create",
] as const

function buildDefaultIntegrations(verticalId: string): Record<string, string | boolean> {
  const vertical = getVertical(verticalId)
  const result: Record<string, string | boolean> = {}
  for (const preset of vertical.presetIntegrations) {
    if (preset.type === "radio" && preset.defaultValue) {
      result[preset.id] = preset.defaultValue
    } else if (preset.type === "toggle") {
      result[preset.id] = preset.defaultEnabled ?? false
    }
  }
  return result
}

export function isIntegrationsStepValid(formData: KioskFormData): boolean {
  const vertical = getVertical(formData.verticalId)
  const requiredRadios = vertical.presetIntegrations.filter(
    (p) => p.type === "radio" && p.required,
  )

  if (requiredRadios.length === 0) {
    return formData.customIntegrations.length > 0
  }

  for (const radio of requiredRadios) {
    const value = formData.integrations[radio.id]
    if (value === "custom" && formData.customIntegrations.length === 0) {
      return false
    }
  }
  return true
}

function createInitialFormData(): KioskFormData {
  return {
    verticalId: defaultVerticalId,
    integrations: buildDefaultIntegrations(defaultVerticalId),
    customIntegrations: [],
    catalogProducts: [],
    profileCount: 50,
    companyName: "",
    businessType: "",
    companyDomain: "",
    companyDescription: "",
    targetAudience: "",
    brandVoice: "",
  }
}

interface KioskFormContextValue {
  currentStep: number
  setCurrentStep: (step: number) => void
  goNext: () => void
  goBack: () => void
  completedSteps: Set<number>
  markStepCompleted: (step: number) => void

  formData: KioskFormData
  updateField: <K extends keyof KioskFormData>(key: K, value: KioskFormData[K], source?: FieldSource) => void
  updateIntegration: (integrationId: string, value: string | boolean) => void
  setCustomIntegrations: (integrations: CustomIntegration[]) => void
  setCatalogProducts: (products: CatalogProduct[]) => void
  setVerticalId: (id: string) => void
  bulkUpdateFromChat: (data: ChatFormData) => void
  reset: () => void
  resetKey: number

  isCustomWizardOpen: boolean
  setCustomWizardOpen: (open: boolean) => void

  integrationsValid: boolean

  fieldSources: Partial<Record<keyof KioskFormData, FieldSource>>
}

const KioskFormContext = React.createContext<KioskFormContextValue | null>(null)

export function useKioskForm() {
  const ctx = React.useContext(KioskFormContext)
  if (!ctx) throw new Error("useKioskForm must be used within KioskFormProvider")
  return ctx
}

export function KioskFormProvider({ children }: { children: React.ReactNode }) {
  const [currentStep, setCurrentStepRaw] = React.useState(0)
  const [completedSteps, setCompletedSteps] = React.useState<Set<number>>(new Set())
  const [formData, setFormData] = React.useState<KioskFormData>(createInitialFormData)
  const [fieldSources, setFieldSources] = React.useState<Partial<Record<keyof KioskFormData, FieldSource>>>({})
  const [resetKey, setResetKey] = React.useState(0)
  const [isCustomWizardOpen, setCustomWizardOpen] = React.useState(false)

  const markStepCompleted = React.useCallback((step: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev)
      next.add(step)
      return next
    })
  }, [])

  const setCurrentStep = React.useCallback((step: number) => {
    if (step >= 0 && step < STEP_COUNT) {
      setCurrentStepRaw(step)
    }
  }, [])

  const goNext = React.useCallback(() => {
    setCurrentStepRaw((prev) => {
      if (prev < STEP_COUNT - 1) {
        markStepCompleted(prev)
        return prev + 1
      }
      return prev
    })
  }, [markStepCompleted])

  const goBack = React.useCallback(() => {
    setCurrentStepRaw((prev) => (prev > 0 ? prev - 1 : prev))
  }, [])

  const updateField = React.useCallback(<K extends keyof KioskFormData>(
    key: K,
    value: KioskFormData[K],
    source: FieldSource = "manual",
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
    setFieldSources((prev) => ({ ...prev, [key]: source }))
  }, [])

  const updateIntegration = React.useCallback((integrationId: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      integrations: { ...prev.integrations, [integrationId]: value },
    }))
  }, [])

  const setCustomIntegrations = React.useCallback((integrations: CustomIntegration[]) => {
    setFormData((prev) => ({ ...prev, customIntegrations: integrations }))
  }, [])

  const setCatalogProducts = React.useCallback((products: CatalogProduct[]) => {
    setFormData((prev) => ({ ...prev, catalogProducts: products }))
  }, [])

  const setVerticalId = React.useCallback((id: string) => {
    setFormData((prev) => ({
      ...prev,
      verticalId: id,
      integrations: buildDefaultIntegrations(id),
    }))
  }, [])

  const bulkUpdateFromChat = React.useCallback((data: ChatFormData) => {
    const vid = data.verticalId ?? defaultVerticalId
    const defaultIntegrations = buildDefaultIntegrations(vid)
    const mergedIntegrations = data.integrations
      ? { ...defaultIntegrations, ...data.integrations }
      : defaultIntegrations

    const catalogProducts: CatalogProduct[] = (data.catalogProducts ?? []).map(
      (p, i) => ({
        id: `chat-product-${i}-${Date.now()}`,
        name: p.name,
        price: p.price,
        category: p.category,
        description: p.description ?? "",
        sku: p.sku ?? "",
        imageUrl: "",
        attributes: [],
      }),
    )

    setFormData((prev) => ({
      ...prev,
      verticalId: vid,
      integrations: mergedIntegrations,
      ...(catalogProducts.length > 0 && { catalogProducts }),
      ...(data.profileCount !== undefined && { profileCount: data.profileCount }),
      ...(data.companyName !== undefined && { companyName: data.companyName }),
      ...(data.businessType !== undefined && { businessType: data.businessType }),
      ...(data.companyDomain !== undefined && { companyDomain: data.companyDomain }),
      ...(data.companyDescription !== undefined && { companyDescription: data.companyDescription }),
      ...(data.targetAudience !== undefined && { targetAudience: data.targetAudience }),
      ...(data.brandVoice !== undefined && { brandVoice: data.brandVoice }),
    }))

    const sourceUpdate: Partial<Record<keyof KioskFormData, FieldSource>> = {}
    const textFields = ["companyName", "businessType", "companyDomain", "companyDescription", "targetAudience", "brandVoice"] as const
    for (const key of textFields) {
      if (data[key] !== undefined) {
        sourceUpdate[key] = "chat"
      }
    }
    setFieldSources((prev) => ({ ...prev, ...sourceUpdate }))

    const completed = new Set([0, 1])
    if (catalogProducts.length > 0) completed.add(2)
    if (data.integrations) completed.add(3)
    setCompletedSteps((prev) => {
      const next = new Set(prev)
      for (const s of completed) next.add(s)
      return next
    })
    setCurrentStepRaw(4)
  }, [])

  const reset = React.useCallback(() => {
    setCurrentStepRaw(0)
    setCompletedSteps(new Set())
    setFormData(createInitialFormData())
    setFieldSources({})
    setResetKey((k) => k + 1)
    setCustomWizardOpen(false)
  }, [])

  const integrationsValid = isIntegrationsStepValid(formData)

  const value = React.useMemo<KioskFormContextValue>(() => ({
    currentStep,
    setCurrentStep,
    goNext,
    goBack,
    completedSteps,
    markStepCompleted,
    formData,
    updateField,
    updateIntegration,
    setCustomIntegrations,
    setCatalogProducts,
    setVerticalId,
    bulkUpdateFromChat,
    reset,
    resetKey,
    isCustomWizardOpen,
    setCustomWizardOpen,
    integrationsValid,
    fieldSources,
  }), [
    currentStep, setCurrentStep, goNext, goBack,
    completedSteps, markStepCompleted,
    formData, updateField, updateIntegration, setCustomIntegrations, setCatalogProducts, setVerticalId,
    bulkUpdateFromChat, reset, resetKey, isCustomWizardOpen, setCustomWizardOpen, integrationsValid, fieldSources,
  ])

  return (
    <KioskFormContext.Provider value={value}>
      {children}
    </KioskFormContext.Provider>
  )
}
