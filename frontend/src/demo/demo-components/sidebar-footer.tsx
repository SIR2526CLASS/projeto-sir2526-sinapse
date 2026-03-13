import { LogOut } from "lucide-react";

import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";

type Props = {
  currentUser: unknown | null;
  onLogout: () => void;
};

export function AppSidebarFooter({ currentUser, onLogout }: Props) {
  if (!currentUser) return null;

  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={onLogout}
            tooltip="Logout"
            className="text-destructive hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>Terminar sessão</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
