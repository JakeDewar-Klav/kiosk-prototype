"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { Bot, Sparkles, ArrowUp, Check, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { getVertical } from "@/lib/verticals"
import { useKioskForm, type ChatFormData } from "@/lib/kiosk-form-context"

interface PopulateFormPart {
  type: string
  toolCallId: string
  toolName?: string
  state: string
  input?: ChatFormData
  output?: { success: boolean; message: string }
  approval?: { id: string; approved?: boolean }
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="max-w-[80%] rounded-xl px-4 py-3 bg-muted text-foreground">
        <div className="flex items-center gap-1">
          <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:0ms]" />
          <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:150ms]" />
          <span className="size-1.5 rounded-full bg-muted-foreground/60 animate-bounce [animation-delay:300ms]" />
        </div>
      </div>
    </div>
  )
}

function ConfirmationCard({
  toolPart,
  onApprove,
  onReject,
  formApplied,
}: {
  toolPart: PopulateFormPart
  onApprove: () => void
  onReject: () => void
  formApplied: boolean
}) {
  const data = toolPart.input
  if (!data) return null

  const vertical = data.verticalId ? getVertical(data.verticalId) : null
  const fields = [
    { label: "Industry", value: vertical?.label },
    { label: "Company", value: data.companyName },
    { label: "Type", value: data.businessType },
    { label: "Domain", value: data.companyDomain },
    { label: "Description", value: data.companyDescription },
    { label: "Audience", value: data.targetAudience },
    { label: "Brand voice", value: data.brandVoice },
  ].filter((f) => f.value)

  const products = data.catalogProducts ?? []
  const integrations = data.integrations
  const resolvedVertical = vertical ?? (data.verticalId ? getVertical(data.verticalId) : null)

  const isApprovalRequested = toolPart.state === "approval-requested"
  const wasRejected = toolPart.approval?.approved === false
  const dimmed = wasRejected ? "line-through opacity-50" : ""

  return (
    <div className="flex justify-start">
      <div className="max-w-[90%] rounded-xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <span className="text-sm font-semibold">
            {formApplied
              ? "Applied to form"
              : wasRejected
                ? "Configuration rejected"
                : "Proposed configuration"}
          </span>
        </div>

        <div className="space-y-1.5">
          {fields.map((f) => (
            <div key={f.label} className="flex items-start gap-2 text-sm">
              <span className="text-muted-foreground shrink-0 w-20">{f.label}</span>
              <span className={`text-foreground ${dimmed}`}>{f.value}</span>
            </div>
          ))}
        </div>

        {products.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Products ({products.length})
            </span>
            <div className="grid gap-1">
              {products.map((p, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between text-sm ${dimmed}`}
                >
                  <span className="text-foreground truncate">{p.name}</span>
                  <span className="text-muted-foreground shrink-0 ml-2 font-mono text-xs">
                    ${p.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {integrations && resolvedVertical && resolvedVertical.presetIntegrations.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Integrations
            </span>
            <div className="grid gap-1">
              {resolvedVertical.presetIntegrations.map((preset) => {
                const val = integrations[preset.id]
                if (val === undefined) return null
                let display: string
                if (typeof val === "boolean") {
                  display = val ? "Enabled" : "Disabled"
                } else if (preset.options) {
                  const match = preset.options.find((o) => o.value === val)
                  display = match?.label ?? String(val)
                } else {
                  display = String(val)
                }
                return (
                  <div
                    key={preset.id}
                    className={`flex items-center justify-between text-sm ${dimmed}`}
                  >
                    <span className="text-muted-foreground">{preset.label}</span>
                    <span className="text-foreground">{display}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {isApprovalRequested && (
          <div className="flex items-center gap-2 pt-1">
            <Button size="sm" variant="ghost" className="h-8 text-sm" onClick={onReject}>
              <X className="size-3 mr-1.5" />
              Reject
            </Button>
            <Button size="sm" className="h-8 text-sm" onClick={onApprove}>
              <Check className="size-3 mr-1.5" />
              Apply to form
            </Button>
          </div>
        )}

        {formApplied && (
          <div className="inline-flex items-center gap-1.5 rounded-md bg-success/50 px-2 py-1">
            <Check className="size-3 text-success-foreground" />
            <span className="text-xs text-success-foreground font-medium">
              Form updated — review in the configuration panel
            </span>
          </div>
        )}

        {wasRejected && (
          <div className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1">
            <X className="size-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-medium">
              Rejected — tell me what to change
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export function ChatPanel() {
  const { formData, bulkUpdateFromChat, resetKey } = useKioskForm()
  const vertical = getVertical(formData.verticalId)
  const messagesEndRef = React.useRef<HTMLDivElement>(null)
  const [inputValue, setInputValue] = React.useState("")
  const [appliedToolCallIds, setAppliedToolCallIds] = React.useState<Set<string>>(new Set())

  const { messages, setMessages, sendMessage, status, addToolApprovalResponse } =
    useChat()

  const handleApprove = React.useCallback(
    (toolPart: PopulateFormPart) => {
      if (!toolPart.approval?.id || !toolPart.input) return
      bulkUpdateFromChat(toolPart.input)
      setAppliedToolCallIds((prev) => new Set(prev).add(toolPart.toolCallId))
      addToolApprovalResponse({
        id: toolPart.approval.id,
        approved: true,
      })
    },
    [bulkUpdateFromChat, addToolApprovalResponse],
  )

  const handleReject = React.useCallback(
    (toolPart: PopulateFormPart) => {
      if (!toolPart.approval?.id) return
      addToolApprovalResponse({
        id: toolPart.approval.id,
        approved: false,
        reason: "User wants to make changes",
      })
    },
    [addToolApprovalResponse],
  )

  React.useEffect(() => {
    if (resetKey > 0) {
      setMessages([])
      setAppliedToolCallIds(new Set())
    }
  }, [resetKey, setMessages])

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, status])

  const handleSubmit = React.useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const text = inputValue.trim()
      if (!text) return
      setInputValue("")
      sendMessage({ text })
    },
    [inputValue, sendMessage],
  )

  const handleSuggestionClick = React.useCallback(
    (suggestion: string) => {
      sendMessage({ text: suggestion })
    },
    [sendMessage],
  )

  const suggestions = vertical.suggestions
  const hasMessages = messages.length > 0
  const isActive = status === "submitted" || status === "streaming"

  return (
    <div className="flex flex-1 flex-col h-full">
      <header className="flex items-center justify-between border-b border-border px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-8 rounded-lg bg-primary text-primary-foreground">
            <Bot className="size-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold">AI Assistant</h2>
            <p className="text-sm text-muted-foreground">
              Describe your demo environment and I&apos;ll fill out the form for
              you
            </p>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="text-sm text-muted-foreground">
          <Sparkles className="size-3 mr-1" />
          Take a tour
        </Button>
      </header>

      {!hasMessages ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8">
          <div className="flex flex-col items-center gap-4 max-w-md text-center">
            <div className="flex items-center justify-center size-16 rounded-2xl bg-muted">
              <Bot className="size-8 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-semibold">Start a conversation</h3>
            <p className="text-base text-muted-foreground leading-relaxed">
              Tell me about the demo environment you want to create. Include
              details like the business name, industry, target audience, and any
              specific integrations you need.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSuggestionClick(s)}
                  className="rounded-full border border-border bg-muted/50 px-4 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {messages.map((msg) => {
            if (msg.role === "user") {
              const textParts = msg.parts.filter((p) => p.type === "text")
              const text = textParts.map((p) => p.text).join("")
              if (!text) return null
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] rounded-xl px-4 py-2.5 text-sm leading-relaxed bg-interactive text-interactive-foreground">
                    {text}
                  </div>
                </div>
              )
            }

            if (msg.role === "assistant") {
              return (
                <React.Fragment key={msg.id}>
                  {msg.parts.map((part, idx) => {
                    if (part.type === "text" && part.text) {
                      return (
                        <div key={idx} className="flex justify-start">
                          <div className="max-w-[80%] rounded-xl px-4 py-2.5 text-sm leading-relaxed bg-muted text-foreground whitespace-pre-wrap">
                            {part.text}
                          </div>
                        </div>
                      )
                    }

                    const p = part as unknown as PopulateFormPart
                    if (
                      p.type === "tool-populate_form" ||
                      (p.type === "dynamic-tool" && p.toolName === "populate_form")
                    ) {
                      return (
                        <ConfirmationCard
                          key={idx}
                          toolPart={p}
                          onApprove={() => handleApprove(p)}
                          onReject={() => handleReject(p)}
                          formApplied={appliedToolCallIds.has(p.toolCallId)}
                        />
                      )
                    }

                    return null
                  })}
                </React.Fragment>
              )
            }

            return null
          })}
          {isActive && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      )}

      <div className="border-t border-border p-4">
        <form onSubmit={handleSubmit} className="relative">
          <Input
            placeholder="Describe the demo environment you want to create..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isActive}
            className="pr-10 h-11 bg-muted/50 border-border"
          />
          <Button
            type="submit"
            size="icon"
            disabled={isActive || !inputValue.trim()}
            className="absolute right-1 top-1 size-9 rounded-lg"
          >
            {isActive ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowUp className="size-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  )
}
