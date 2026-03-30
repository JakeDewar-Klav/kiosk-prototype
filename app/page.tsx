"use client"

import * as React from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { SubSidebar } from "@/components/sub-sidebar"
import { ChatPanel } from "@/components/chat-panel"
import { ConfigPanel } from "@/components/config-panel"
import { EnvironmentDetailPanel } from "@/components/environment-detail-panel"
import { KioskFormProvider } from "@/lib/kiosk-form-context"
import { getMockEnvironment } from "@/lib/mock-environments"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

export default function Page() {
  const [selectedEnvId, setSelectedEnvId] = React.useState<string | null>(null)
  const selectedEnv = selectedEnvId ? getMockEnvironment(selectedEnvId) : null

  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset className="flex flex-row flex-1 h-svh overflow-hidden">
        <SubSidebar
          selectedEnvId={selectedEnvId}
          onSelectEnv={setSelectedEnvId}
          onNewEnvironment={() => setSelectedEnvId(null)}
        />
        {selectedEnv ? (
          <EnvironmentDetailPanel env={selectedEnv} />
        ) : (
          <KioskFormProvider>
            <ChatPanel />
            <ConfigPanel />
          </KioskFormProvider>
        )}
      </SidebarInset>
    </SidebarProvider>
  )
}
