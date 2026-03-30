"use client"

import * as React from "react"
import { ChevronRight, ChevronLeft, ArrowRight, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StepIndicator } from "@/components/step-indicator"
import { IndustryStep } from "@/components/steps/industry-step"
import { IntegrationsStep } from "@/components/steps/integrations-step"
import { CompanyBrandStep } from "@/components/steps/company-brand-step"
import { ProductsProfilesStep } from "@/components/steps/products-profiles-step"
import { ReviewStep } from "@/components/steps/review-step"
import { STEP_COUNT, STEP_LABELS, useKioskForm } from "@/lib/kiosk-form-context"
import { Info } from "lucide-react"

const STEP_COMPONENTS = [
  IndustryStep,
  CompanyBrandStep,
  ProductsProfilesStep,
  IntegrationsStep,
  ReviewStep,
]

function widthForStep(step: number) {
  if (step === 2 || step === 3) return "w-[500px] min-w-[500px]"
  return "w-[400px] min-w-[400px]"
}

export function ConfigPanel() {
  const [isOpen, setIsOpen] = React.useState(true)
  const { currentStep, goNext, goBack, reset, isCustomWizardOpen, integrationsValid } = useKioskForm()

  const StepComponent = STEP_COMPONENTS[currentStep]
  const isLastStep = currentStep === STEP_COUNT - 1
  const isFirstStep = currentStep === 0
  const panelWidth = widthForStep(currentStep)

  return (
    <div
      className={`border-l border-border bg-card transition-all duration-300 flex flex-col h-full overflow-hidden ${
        isOpen ? panelWidth : "w-10 min-w-10"
      }`}
    >
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center justify-center h-full hover:bg-muted/50 transition-colors"
        >
          <ChevronRight className="size-4 text-muted-foreground rotate-180" />
        </button>
      ) : (
        <>
          {/* Header */}
          <div className="border-b border-border">
            <div className="flex items-center justify-between px-4 py-3">
              <h2 className="text-base font-semibold">Demo Configuration</h2>
              <div className="flex items-center gap-1">
                {!isFirstStep && (
                  <button
                    onClick={reset}
                    className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted/50"
                    title="Start over"
                  >
                    <RotateCcw className="size-3.5" />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-muted/50"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
            <StepIndicator />
          </div>

          {/* Step content */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            <div
              key={currentStep}
              className={`px-4 py-5 animate-in fade-in slide-in-from-right-2 duration-200 ${
                isCustomWizardOpen ? "min-h-full flex flex-col" : ""
              }`}
            >
              <StepComponent />
            </div>
          </div>

          {/* Footer navigation — hidden during custom integration sub-wizard */}
          {!isCustomWizardOpen && (() => {
            const nextDisabled = currentStep === 3 && !integrationsValid
            return (
              <div className="shrink-0 border-t border-border px-4 py-3 space-y-2">
                <div className="flex items-center gap-2">
                  {!isFirstStep && (
                    <Button
                      variant="ghost"
                      onClick={goBack}
                      className="h-9 text-sm text-muted-foreground hover:text-foreground"
                    >
                      <ChevronLeft className="size-4 mr-1" />
                      Back
                    </Button>
                  )}
                  <div className="flex-1" />
                  {isLastStep ? (
                    <Button className="h-9 text-sm px-5" disabled={!integrationsValid}>
                      Create Demo Environment
                    </Button>
                  ) : (
                    <Button
                      onClick={goNext}
                      disabled={nextDisabled}
                      className="h-9 text-sm"
                    >
                      {STEP_LABELS[currentStep + 1]}
                      <ArrowRight className="size-4 ml-1.5" />
                    </Button>
                  )}
                </div>
                {nextDisabled && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5 justify-end">
                    <Info className="size-3 shrink-0" />
                    Add at least one integration to continue
                  </p>
                )}
              </div>
            )
          })()}
        </>
      )}
    </div>
  )
}
