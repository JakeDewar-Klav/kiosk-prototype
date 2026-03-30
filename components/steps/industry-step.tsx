"use client"

import { verticals } from "@/lib/verticals"
import { useKioskForm } from "@/lib/kiosk-form-context"

export function IndustryStep() {
  const { formData, setVerticalId } = useKioskForm()

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Select your industry</h3>
        <p className="text-sm text-muted-foreground">
          This determines available integrations and field defaults.
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {verticals.map((v) => {
          const Icon = v.icon
          const isSelected = v.id === formData.verticalId
          return (
            <button
              key={v.id}
              onClick={() => setVerticalId(v.id)}
              className={`flex flex-col items-center gap-2 rounded-lg border px-3 py-4 text-sm font-medium transition-all ${
                isSelected
                  ? "border-interactive bg-interactive/10 text-foreground ring-1 ring-interactive/20"
                  : "border-border/60 bg-muted/10 text-muted-foreground hover:border-border hover:text-foreground"
              }`}
            >
              <Icon className="size-5" />
              {v.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
