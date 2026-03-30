"use client"

import * as React from "react"
import {
  ChevronLeft,
  ArrowRight,
  Check,
  Plus,
  X,
  GripVertical,
  Puzzle,
  Settings,
  Tags,
  ListOrdered,
  Eye,
  Target,
  BadgeCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  DragOverlay,
  pointerWithin,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core"
import type {
  CustomIntegration,
  CustomMetric,
  CustomMetadataField,
  MetadataFieldType,
  MetricBucket,
} from "@/lib/kiosk-form-context"

function generateId() {
  return Math.random().toString(36).substring(2, 9)
}

const SUB_STEPS = [
  { label: "Name", icon: Puzzle },
  { label: "Metrics", icon: Settings },
  { label: "Metadata", icon: Tags },
  { label: "Sequence", icon: ListOrdered },
] as const

function SubStepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1 px-1">
      {SUB_STEPS.map((step, i) => {
        const Icon = step.icon
        const isActive = i === current
        const isDone = i < current
        return (
          <React.Fragment key={step.label}>
            {i > 0 && (
              <div
                className={`h-px flex-1 transition-colors ${
                  isDone ? "bg-interactive/30" : "bg-border"
                }`}
              />
            )}
            <div
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                isActive
                  ? "bg-interactive/10 text-interactive ring-1 ring-interactive/15"
                  : isDone
                    ? "text-interactive/60"
                    : "text-muted-foreground/50"
              }`}
            >
              {isDone ? (
                <Check className="size-3" />
              ) : (
                <Icon className="size-3" />
              )}
              <span className="hidden sm:inline">{step.label}</span>
            </div>
          </React.Fragment>
        )
      })}
    </div>
  )
}

// -- Sub-step 1: Name --

function NameStep({
  name,
  onChange,
}: {
  name: string
  onChange: (name: string) => void
}) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  React.useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-8 space-y-4">
      <div className="flex items-center justify-center size-12 rounded-2xl bg-muted">
        <Puzzle className="size-6 text-muted-foreground" />
      </div>
      <div className="text-center space-y-1">
        <h3 className="text-base font-semibold">Name your integration</h3>
        <p className="text-sm text-muted-foreground">
          Give it a recognizable name like the platform or tool it represents.
        </p>
      </div>
      <Input
        ref={inputRef}
        placeholder="e.g., Atlas, Loyalty Engine, Shopify"
        value={name}
        onChange={(e) => onChange(e.target.value)}
        className="max-w-[320px] h-10 text-sm text-center bg-muted/30"
      />
    </div>
  )
}

// -- Sub-step 2: Metrics --

function MetricsStep({
  integrationName,
  metrics,
  onAdd: onAddMetric,
  onRemove: onRemoveMetric,
}: {
  integrationName: string
  metrics: CustomMetric[]
  onAdd: (name: string) => void
  onRemove: (id: string) => void
}) {
  const [inputValue, setInputValue] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return
    onAddMetric(trimmed)
    setInputValue("")
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAdd()
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">
          What does {integrationName || "this integration"} track?
        </h3>
        <p className="text-sm text-muted-foreground">
          Add the types of customer actions this integration records.
        </p>
      </div>

      <div className="flex gap-2">
        <Input
          ref={inputRef}
          placeholder="e.g., Viewed Product, Started Checkout"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="h-9 text-sm bg-muted/30 flex-1"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={handleAdd}
          disabled={!inputValue.trim()}
          className="h-9 px-3"
        >
          <Plus className="size-3.5 mr-1" />
          Add
        </Button>
      </div>

      {metrics.length > 0 ? (
        <div className="space-y-1.5">
          {metrics.map((metric, index) => (
            <div
              key={metric.id}
              className="flex items-center gap-2.5 rounded-md border border-border bg-muted/10 px-3 py-2.5 group"
            >
              <span className="text-sm text-muted-foreground/60 font-mono w-4 text-right">
                {index + 1}
              </span>
              <Settings className="size-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-medium flex-1">{metric.name}</span>
              <Badge variant="secondary" className="text-xs px-1.5 py-0">
                {metric.metadataFields.length} fields
              </Badge>
              <button
                onClick={() => onRemoveMetric(metric.id)}
                className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
              >
                <X className="size-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-border/60 bg-muted/5 px-4 py-6 text-center">
          <p className="text-sm text-muted-foreground">
            No metrics added yet. Type a name above and click Add.
          </p>
        </div>
      )}
    </div>
  )
}

// -- Sub-step 3: Metadata --

const FIELD_TYPE_OPTIONS: { value: MetadataFieldType; label: string }[] = [
  { value: "string", label: "string" },
  { value: "number", label: "number" },
  { value: "currency", label: "currency" },
  { value: "boolean", label: "boolean" },
]

function MetricPayloadEditor({
  metric,
  onAddField,
  onRemoveField,
}: {
  metric: CustomMetric
  onAddField: (metricId: string, key: string, dataType: MetadataFieldType) => void
  onRemoveField: (metricId: string, fieldId: string) => void
}) {
  const [inputValue, setInputValue] = React.useState("")
  const [selectedType, setSelectedType] = React.useState<MetadataFieldType>("string")
  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleAdd = () => {
    const trimmed = inputValue.trim()
    if (!trimmed) return
    onAddField(metric.id, trimmed, selectedType)
    setInputValue("")
    setSelectedType("string")
    inputRef.current?.focus()
  }

  return (
    <div className="rounded-md border border-border bg-muted/5 overflow-hidden">
      {metric.metadataFields.length > 0 && (
        <div className="divide-y divide-border/50">
          {metric.metadataFields.map((field) => (
            <div
              key={field.id}
              className="flex items-center gap-2.5 px-3 py-2 group"
            >
              <span className="text-sm font-mono text-muted-foreground shrink-0 w-28 truncate">
                {field.key}
              </span>
              <span className="text-muted-foreground/40 text-sm shrink-0">:</span>
              <Badge variant="secondary" className="text-xs px-1.5 py-0 font-mono shrink-0">
                {field.dataType}
              </Badge>
              {field.exampleValue && (
                <span className="text-sm font-mono text-muted-foreground/50 truncate">
                  {field.exampleValue}
                </span>
              )}
              <div className="flex-1" />
              <button
                onClick={() => onRemoveField(metric.id, field.id)}
                className="text-muted-foreground/40 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 shrink-0"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      <div className={`px-3 py-2 flex gap-2 ${metric.metadataFields.length > 0 ? "border-t border-dashed border-border/50" : ""}`}>
        <Input
          ref={inputRef}
          placeholder="Field key, e.g. category"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault()
              handleAdd()
            }
          }}
          className="h-8 text-sm bg-muted/30 border border-border/60 rounded-md px-2 flex-1"
        />
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as MetadataFieldType)}
          className="h-8 text-xs font-mono bg-muted/30 border border-border/60 rounded-md px-1.5 text-muted-foreground shrink-0 cursor-pointer"
        >
          {FIELD_TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <Button
          size="sm"
          variant="outline"
          onClick={handleAdd}
          disabled={!inputValue.trim()}
          className="h-8 px-3 text-sm"
        >
          <Plus className="size-3.5 mr-1" />
          Add
        </Button>
      </div>
    </div>
  )
}

function MetadataStep({
  metrics,
  onAddField,
  onRemoveField,
}: {
  metrics: CustomMetric[]
  onAddField: (metricId: string, key: string, dataType: MetadataFieldType) => void
  onRemoveField: (metricId: string, fieldId: string) => void
}) {
  if (metrics.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 bg-muted/5 px-4 py-8 text-center space-y-2">
        <Tags className="size-8 text-muted-foreground/30 mx-auto" />
        <p className="text-sm text-muted-foreground">
          Go back and add some metrics first.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">
          What details does each metric include?
        </h3>
        <p className="text-sm text-muted-foreground">
          Define the event payload fields recorded with each metric.
        </p>
      </div>

      <Accordion defaultValue={[metrics[0]?.id]} multiple>
        {metrics.map((metric) => (
          <AccordionItem key={metric.id} value={metric.id} className="border-0">
            <AccordionTrigger className="py-2 px-0 hover:no-underline">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Settings className="size-4 text-muted-foreground shrink-0" />
                <span className="text-sm font-medium truncate">{metric.name}</span>
                <Badge variant="secondary" className="text-xs px-1.5 py-0 shrink-0">
                  {metric.metadataFields.length} fields
                </Badge>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <MetricPayloadEditor
                metric={metric}
                onAddField={onAddField}
                onRemoveField={onRemoveField}
              />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}

// -- Sub-step 4: Sequence --

const FUNNEL_BUCKETS: {
  id: MetricBucket
  label: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  accent: string
  accentBg: string
  accentBorder: string
  accentRing: string
}[] = [
  {
    id: "browse",
    label: "Browse",
    description: "Awareness & discovery",
    icon: Eye,
    accent: "text-blue-400",
    accentBg: "bg-blue-500/10",
    accentBorder: "border-blue-500/20",
    accentRing: "ring-blue-500/20",
  },
  {
    id: "intent",
    label: "Intent",
    description: "Purchase or booking signals",
    icon: Target,
    accent: "text-amber-400",
    accentBg: "bg-amber-500/10",
    accentBorder: "border-amber-500/20",
    accentRing: "ring-amber-500/20",
  },
  {
    id: "conversion",
    label: "Conversion",
    description: "Completed goals",
    icon: BadgeCheck,
    accent: "text-emerald-400",
    accentBg: "bg-emerald-500/10",
    accentBorder: "border-emerald-500/20",
    accentRing: "ring-emerald-500/20",
  },
]

function DraggableMetric({ metric }: { metric: CustomMetric }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: metric.id,
  })

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`flex items-center gap-2 rounded-md border border-border/60 bg-muted/10 px-2.5 py-1.5 cursor-grab active:cursor-grabbing select-none transition-opacity ${
        isDragging ? "opacity-20" : "hover:bg-muted/20"
      }`}
    >
      <GripVertical className="size-3 text-muted-foreground/40 shrink-0" />
      <Settings className="size-3 text-muted-foreground shrink-0" />
      <span className="text-sm font-medium flex-1 truncate">{metric.name}</span>
    </div>
  )
}

function FunnelBucket({
  bucket,
  metrics,
  funnelIndex,
}: {
  bucket: (typeof FUNNEL_BUCKETS)[number]
  metrics: CustomMetric[]
  funnelIndex: number
}) {
  const { setNodeRef, isOver } = useDroppable({ id: bucket.id })
  const Icon = bucket.icon

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border transition-all duration-150 ${
        isOver
          ? `${bucket.accentBorder} ${bucket.accentBg} ring-1 ${bucket.accentRing}`
          : "border-border/40 bg-card/30"
      }`}
      style={{
        marginLeft: `${funnelIndex * 6}px`,
        marginRight: `${funnelIndex * 6}px`,
      }}
    >
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/20">
        <div
          className={`flex items-center justify-center size-5 rounded ${bucket.accentBg}`}
        >
          <Icon className={`size-3 ${bucket.accent}`} />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider">
          {bucket.label}
        </span>
        <span className="text-[11px] text-muted-foreground/50">
          {bucket.description}
        </span>
        <div className="flex-1" />
        {metrics.length > 0 && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
            {metrics.length}
          </Badge>
        )}
      </div>
      <div className="p-2 space-y-1 min-h-[44px]">
        {metrics.length > 0 ? (
          metrics.map((m) => <DraggableMetric key={m.id} metric={m} />)
        ) : (
          <div className="flex items-center justify-center h-8 rounded border border-dashed border-border/25 text-[11px] text-muted-foreground/30">
            Drop metrics here
          </div>
        )}
      </div>
    </div>
  )
}

function UnassignedPool({ metrics }: { metrics: CustomMetric[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: "unassigned" })

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border transition-all duration-150 ${
        isOver
          ? "border-interactive/30 bg-interactive/5 ring-1 ring-interactive/15"
          : "border-border/40 bg-muted/5"
      }`}
    >
      <div className="flex items-center gap-2 px-3 py-2 border-b border-border/20">
        <ListOrdered className="size-3.5 text-muted-foreground/50" />
        <span className="text-xs font-medium text-muted-foreground">
          Unassigned
        </span>
        <div className="flex-1" />
        {metrics.length > 0 && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
            {metrics.length}
          </Badge>
        )}
      </div>
      <div className="p-2 min-h-[44px]">
        {metrics.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {metrics.map((m) => (
              <DraggableMetric key={m.id} metric={m} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-8 text-[11px] text-muted-foreground/30">
            All metrics assigned
          </div>
        )}
      </div>
    </div>
  )
}

function SequenceStep({
  metrics,
  onReorder,
}: {
  metrics: CustomMetric[]
  onReorder: (metrics: CustomMetric[]) => void
}) {
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const grouped = React.useMemo(() => {
    const g: Record<string, CustomMetric[]> = {
      unassigned: [],
      browse: [],
      intent: [],
      conversion: [],
    }
    for (const m of metrics) {
      g[m.bucket || "unassigned"].push(m)
    }
    return g
  }, [metrics])

  const activeMetric = activeId
    ? metrics.find((m) => m.id === activeId)
    : null

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over) return

    const targetBucket = over.id as string
    const validBuckets = ["unassigned", "browse", "intent", "conversion"]
    if (!validBuckets.includes(targetBucket)) return

    const newBucket =
      targetBucket === "unassigned"
        ? undefined
        : (targetBucket as MetricBucket)
    const currentMetric = metrics.find((m) => m.id === active.id)
    if (!currentMetric) return
    if ((currentMetric.bucket ?? "unassigned") === targetBucket) return

    onReorder(
      metrics.map((m) =>
        m.id === active.id ? { ...m, bucket: newBucket } : m
      )
    )
  }

  if (metrics.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border/60 bg-muted/5 px-4 py-8 text-center space-y-2">
        <ListOrdered className="size-8 text-muted-foreground/30 mx-auto" />
        <p className="text-sm text-muted-foreground">
          Go back and add some metrics first.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <h3 className="text-base font-semibold">Categorize your metrics</h3>
        <p className="text-sm text-muted-foreground">
          Drag each metric into a funnel stage to define the customer journey.
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <UnassignedPool metrics={grouped.unassigned} />

        <div className="flex justify-center py-0.5">
          <div className="w-px h-3 bg-border/40" />
        </div>

        <div className="space-y-1.5">
          {FUNNEL_BUCKETS.map((bucket, i) => (
            <React.Fragment key={bucket.id}>
              {i > 0 && (
                <div className="flex justify-center">
                  <div className="w-px h-3 bg-border/30" />
                </div>
              )}
              <FunnelBucket
                bucket={bucket}
                metrics={grouped[bucket.id]}
                funnelIndex={i}
              />
            </React.Fragment>
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeMetric ? (
            <div className="flex items-center gap-2 rounded-md border border-interactive/40 bg-background px-2.5 py-1.5 shadow-lg text-sm">
              <GripVertical className="size-3 text-muted-foreground/40" />
              <Settings className="size-3 text-muted-foreground" />
              <span className="font-medium">{activeMetric.name}</span>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

// -- Main Wizard --

interface CustomIntegrationWizardProps {
  initialIntegration?: CustomIntegration
  onComplete: (integration: CustomIntegration) => void
  onCancel: () => void
}

export function CustomIntegrationWizard({
  initialIntegration,
  onComplete,
  onCancel,
}: CustomIntegrationWizardProps) {
  const [subStep, setSubStep] = React.useState(0)
  const [draft, setDraft] = React.useState<CustomIntegration>(() =>
    initialIntegration
      ? structuredClone(initialIntegration)
      : { id: generateId(), name: "", metrics: [] }
  )

  const isFirstSub = subStep === 0
  const isLastSub = subStep === SUB_STEPS.length - 1

  const canAdvance = () => {
    if (subStep === 0) return draft.name.trim().length > 0
    if (subStep === 1) return draft.metrics.length > 0
    return true
  }

  const handleNext = () => {
    if (isLastSub) {
      onComplete(draft)
    } else {
      setSubStep((s) => s + 1)
    }
  }

  const handleBack = () => {
    if (isFirstSub) {
      onCancel()
    } else {
      setSubStep((s) => s - 1)
    }
  }

  const DEFAULT_METADATA_FIELDS: { key: string; dataType: "string" | "number" | "currency" | "boolean"; exampleValue: string }[] = [
    { key: "$value", dataType: "currency", exampleValue: "29.99" },
    { key: "item_name", dataType: "string", exampleValue: "Classic Tee" },
    { key: "item_id", dataType: "string", exampleValue: "SKU-1234" },
    { key: "quantity", dataType: "number", exampleValue: "1" },
    { key: "currency", dataType: "string", exampleValue: "USD" },
  ]

  const addMetric = (name: string) => {
    setDraft((prev) => ({
      ...prev,
      metrics: [
        ...prev.metrics,
        {
          id: generateId(),
          name,
          metadataFields: DEFAULT_METADATA_FIELDS.map((f) => ({
            id: generateId(),
            key: f.key,
            dataType: f.dataType,
            exampleValue: f.exampleValue,
          })),
        },
      ],
    }))
  }

  const removeMetric = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      metrics: prev.metrics.filter((m) => m.id !== id),
    }))
  }

  // Metadata field mutations
  const addMetadataField = (metricId: string, key: string, dataType: MetadataFieldType = "string") => {
    setDraft((prev) => ({
      ...prev,
      metrics: prev.metrics.map((m) =>
        m.id === metricId
          ? {
              ...m,
              metadataFields: [
                ...m.metadataFields,
                { id: generateId(), key, dataType, exampleValue: "" },
              ],
            }
          : m
      ),
    }))
  }

  const removeMetadataField = (metricId: string, fieldId: string) => {
    setDraft((prev) => ({
      ...prev,
      metrics: prev.metrics.map((m) =>
        m.id === metricId
          ? {
              ...m,
              metadataFields: m.metadataFields.filter((f) => f.id !== fieldId),
            }
          : m
      ),
    }))
  }

  const reorderMetrics = (reordered: CustomMetric[]) => {
    setDraft((prev) => ({ ...prev, metrics: reordered }))
  }

  return (
    <div className="flex flex-col flex-1">
      {/* Sub-wizard header */}
      <div className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            {initialIntegration ? "Edit" : "New"} Custom Integration
          </p>
          <button
            onClick={onCancel}
            className="text-muted-foreground/50 hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>
        <SubStepIndicator current={subStep} />
      </div>

      {/* Sub-step content */}
      <div
        key={subStep}
        className="flex-1 animate-in fade-in slide-in-from-right-2 duration-200"
      >
        {subStep === 0 && (
          <NameStep name={draft.name} onChange={(name) => setDraft((p) => ({ ...p, name }))} />
        )}
        {subStep === 1 && (
          <MetricsStep
            integrationName={draft.name}
            metrics={draft.metrics}
            onAdd={addMetric}
            onRemove={removeMetric}
          />
        )}
        {subStep === 2 && (
          <MetadataStep
            metrics={draft.metrics}
            onAddField={addMetadataField}
            onRemoveField={removeMetadataField}
          />
        )}
        {subStep === 3 && (
          <SequenceStep metrics={draft.metrics} onReorder={reorderMetrics} />
        )}
      </div>

      {/* Sub-wizard footer — anchored to bottom via flex layout */}
      <div className="border-t border-border pt-3 mt-auto flex items-center gap-2">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="h-9 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4 mr-1" />
          {isFirstSub ? "Cancel" : "Back"}
        </Button>
        <div className="flex-1" />
        <Button
          onClick={handleNext}
          disabled={!canAdvance()}
          className="h-9 text-sm"
        >
          {isLastSub ? (
            <>
              <Check className="size-4 mr-1" />
              Done
            </>
          ) : (
            <>
              {SUB_STEPS[subStep + 1].label}
              <ArrowRight className="size-4 ml-1.5" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
