"use client";

import * as React from "react";
import { Plus, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { mockEnvironments, type MockEnvironment } from "@/lib/mock-environments";

function StatusBadge({ status }: { status: "provisioning" | "ready" }) {
  if (status === "provisioning") {
    return (
      <Badge className="bg-info text-info-foreground border-info-foreground/20 hover:bg-info/80 text-xs px-1.5 py-0">
        provisioning
      </Badge>
    );
  }
  return (
    <Badge className="bg-success text-success-foreground border-success-foreground/20 hover:bg-success/80 text-xs px-1.5 py-0">
      ready
    </Badge>
  );
}

function EnvironmentItem({
  env,
  isActive,
  onClick,
}: {
  env: MockEnvironment;
  isActive?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full text-left rounded-md px-2.5 py-2.5 flex flex-col gap-1 transition-colors",
        "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        isActive && "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
      )}
    >
      <span className="text-sm font-medium truncate w-full block">
        {env.name}
      </span>
      <span className="text-xs text-muted-foreground">{env.expires}</span>
      <StatusBadge status={env.status} />
    </button>
  );
}

interface SubSidebarProps {
  selectedEnvId: string | null;
  onSelectEnv: (id: string) => void;
  onNewEnvironment: () => void;
}

export function SubSidebar({
  selectedEnvId,
  onSelectEnv,
  onNewEnvironment,
}: SubSidebarProps) {
  return (
    <div className="h-full w-[200px] shrink-0 border-r border-border bg-sidebar text-sidebar-foreground flex flex-col">
      <div className="p-2">
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "w-full justify-start gap-1.5 h-8 text-sm",
            selectedEnvId === null &&
              "bg-sidebar-accent text-sidebar-accent-foreground"
          )}
          onClick={onNewEnvironment}
        >
          <Plus className="size-3.5" />
          New Environment
        </Button>
      </div>

      <Separator className="mx-2 w-auto" />

      <ScrollArea className="flex-1">
        <div className="flex flex-col gap-0 p-2">
          <div className="px-2 py-1.5">
            <span className="text-xs font-medium text-sidebar-foreground/70">
              Environments
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            {mockEnvironments.map((env) => (
              <EnvironmentItem
                key={env.id}
                env={env}
                isActive={selectedEnvId === env.id}
                onClick={() => onSelectEnv(env.id)}
              />
            ))}
          </div>
        </div>

        <Separator className="mx-2 w-auto" />

        <div className="flex flex-col gap-0 p-2">
          <div className="px-2 py-1.5">
            <span className="text-xs font-medium text-sidebar-foreground/70">
              Seeds
            </span>
          </div>
          <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="flex size-10 items-center justify-center rounded-lg bg-muted mb-3">
              <Sprout className="size-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">No seeds yet</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Seeds will appear here once created
            </p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
