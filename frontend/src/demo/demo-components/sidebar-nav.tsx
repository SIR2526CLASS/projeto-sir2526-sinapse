import * as React from "react";
import {
  FileText,
  Globe,
  PenTool,
  Shapes,
  PlusCircle,
  Layers,
  LogIn,
  UserPlus,
  FilePenLine,
} from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

export type ActiveView =
  | "tiptap"
  | "excalidraw"
  | "login"
  | "register"
  | "list"
  | "editor"
  | "public"
  | "sessions";

type ViewItem = {
  kind: "view";
  title: string;
  view: ActiveView;
  icon: React.ComponentType<{ className?: string }>;
};

type ActionItem = {
  kind: "action";
  title: string;
  action: "create-session";
  icon: React.ComponentType<{ className?: string }>;
};

type NavItem = ViewItem | ActionItem;

type Props = {
  currentUser: unknown | null;
  activeView: ActiveView | null;
  setActiveView: (view: ActiveView) => void;
  onCreateSessionClick: () => void;
};

export function SidebarNav({
  currentUser,
  activeView,
  setActiveView,
  onCreateSessionClick,
}: Props) {
  const resolvedActiveView: ActiveView =
    activeView ?? (currentUser ? "list" : "login");

  const authedItems: NavItem[] = [
    { kind: "view", title: "My Documents", view: "list", icon: FileText },
    { kind: "view", title: "Public Documents", view: "public", icon: Globe },
    { kind: "view", title: "Sessions", view: "sessions", icon: Layers },
  ];

  const guestItems: NavItem[] = [
    { kind: "view", title: "Login", view: "login", icon: LogIn },
    { kind: "view", title: "Register", view: "register", icon: UserPlus },
  ];

  const items = currentUser ? authedItems : guestItems;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>
        {currentUser ? "Workspace" : "Account"}
      </SidebarGroupLabel>

      <SidebarMenu>
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.kind === "view" && resolvedActiveView === item.view;

          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                tooltip={item.title}
                isActive={isActive}
                onClick={() => {
                  if (item.kind === "view") setActiveView(item.view);
                  else onCreateSessionClick();
                }}
              >
                <Icon className="h-4 w-4" />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
