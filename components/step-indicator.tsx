"use client"

import { STEP_COUNT, STEP_LABELS, useKioskForm } from "@/lib/kiosk-form-context"

export function StepIndicator() {
  const { currentStep } = useKioskForm()

  return (
    <div className="flex items-center justify-between px-4 pb-3">
      <span className="text-base font-medium text-primary">
        {STEP_LABELS[currentStep]}
      </span>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {currentStep + 1}/{STEP_COUNT}
        </span>
        <div className="flex gap-1">
          {Array.from({ length: STEP_COUNT }, (_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${
                i === currentStep
                  ? "w-4 bg-primary"
                  : i < currentStep
                    ? "w-1.5 bg-primary/40"
                    : "w-1.5 bg-muted-foreground/20"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
