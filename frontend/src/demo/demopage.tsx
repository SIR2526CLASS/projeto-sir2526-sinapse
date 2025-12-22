import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ExcalidrawWrapper from "@/components/editor/excalidraw";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { LoginForm } from "./demo-components/login-form";
import { useState } from "react";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";

function DemoPage() {
  const [activeView, setActiveView] = useState<
    "tiptap" | "excalidraw" | "login" | null
  >(null);
  return (
    <>
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader></SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroup>
                <Button onClick={() => setActiveView("tiptap")}>TipTap</Button>
                <Button onClick={() => setActiveView("excalidraw")}>
                  Excalidraw
                </Button>
                <Button onClick={() => setActiveView("login")}>Login</Button>
              </SidebarGroup>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter></SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="bg-background sticky top-0 flex h-14 shrink-0 items-center gap-2">
            <div className="flex flex-1 items-center gap-2 px-3">
              <SidebarTrigger />
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbPage className="line-clamp-1">
                      Project Management & Task Tracking
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="bg-muted/50 mx-auto h-24 w-full max-w-7xl rounded-xl" />
            <div className="bg-muted/50 mx-auto overflow-auto flex-1 w-full max-w-7xl rounded-xl p-4">
              {activeView === "tiptap" && <SimpleEditor />}
              {activeView === "excalidraw" && <ExcalidrawWrapper />}
              {activeView === "login" && <LoginForm />}

              {!activeView && (
                <div className="text-muted-foreground text-center">
                  Select a tool from the sidebar
                </div>
              )}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </>
  );
}

export default DemoPage;
