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
    { kind: "view", title: "Os meus documentos", view: "list", icon: FileText },
    { kind: "view", title: "Documentos públicos", view: "public", icon: Globe },
    {
      kind: "view",
      title: "Sessões de mentoria",
      view: "sessions",
      icon: Layers,
    },
  ];

  const guestItems: NavItem[] = [
    { kind: "view", title: "Iniciar sessão", view: "login", icon: LogIn },
    { kind: "view", title: "Criar conta", view: "register", icon: UserPlus },
  ];

  const items = currentUser ? authedItems : guestItems;

  return (
    <SidebarGroup>
      <SidebarGroupLabel>
        {currentUser ? "Área de trabalho" : "Account"}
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
