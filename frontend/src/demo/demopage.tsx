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
import { DocList } from "./demo-components/doc-list";
import EditorView from "./demo-components/editor-view";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { LoginForm } from "./demo-components/login-form";
import { useEffect, useState } from "react";
import TipTapPage from "./demo-components/tiptap-page";
import ExcalidrawPage from "./demo-components/excalidraw-page";

import * as authApi from "@/lib/api/auth";
import * as sessionApi from "@/lib/api/session";

import { RegisterForm } from "./demo-components/register-form";

import { CreateSessionDialog } from "@/demo/demo-components/sessions/create-session-dialog";

import SessionsPage from "@/demo/demo-components/sessions/sessions-page";

import "./demopage.css";
import { connectSocket } from "@/lib/socket";
import { Toaster, toast } from "sonner";
import SessionLiveNotifier from "./demo-components/sessions/session-live-notifier";

type EditingDocument = {
  id: string;
  title: string;
  kind: "richtext" | "diagram";
  format: string;
  content: any;
  text?: string;
  sessionId?: string;
  isOwner?: boolean;
};

function DemoPage() {
  const [activeView, setActiveView] = useState<
    | "tiptap"
    | "excalidraw"
    | "login"
    | "register"
    | "list"
    | "editor"
    | "sessions"
    | null
  >(null);
  const [editingDocument, setEditingDocument] =
    useState<EditingDocument | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | undefined>(undefined);
  const [loginSuccess, setLoginSuccess] = useState<string | undefined>(
    undefined
  );

  // Register component
  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState<string | undefined>(
    undefined
  );

  // Session dialog
  const [sessionLoading, setSessionLoading] = useState(false);
  const [sessionError, setSessionError] = useState<string | undefined>(
    undefined
  );
  const [open, setOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
  } | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    authApi
      .me()
      .then(setCurrentUser)
      .catch(() => {
        localStorage.removeItem("token");
        setCurrentUser(null);
      });
  }, []);

  async function handleLogin({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) {
    try {
      setLoginLoading(true);
      setLoginError(undefined);

      const { token } = await authApi.login(email, password);
      localStorage.setItem("token", token);

      const user = await authApi.me();
      setCurrentUser(user);

      setLoginSuccess("Logged in successfully");
      setTimeout(() => setLoginSuccess(undefined), 3000);
      connectSocket(token);

      toast.success("Logged in", {
        description: `Welcome back${user?.email ? ", " + user.email : ""}.`,
        id: "auth-login",
      });

      //setActiveView("tiptap");
    } catch (error: any) {
      setLoginError(error.message ?? "Login failed");
      toast.error(error.message ?? "Login failed");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleRegister({
    name,
    email,
    password,
  }: {
    name: string;
    email: string;
    password: string;
  }) {
    try {
      setRegisterLoading(true);
      setRegisterError(undefined);

      const { token } = await authApi.register(name, email, password);
      localStorage.setItem("token", token);

      const user = await authApi.me();
      setCurrentUser(user);
      connectSocket(token);
      toast.success("Account created", {
        description: user?.email ? `Signed in as ${user.email}` : undefined,
      });
      //setActiveView("tiptap");
    } catch (error: any) {
      setRegisterError(error.message ?? "Register failed");
      toast.error(error.message ?? "Register failed", { id: "auth-register-error" });
    } finally {
      setRegisterLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    setEditingDocument(null);
    setLoginError(undefined);
    setLoginSuccess(undefined);
    setRegisterError(undefined);
    setActiveView("login");
    toast.success("Logged out", { id: "auth-logout" });
  }

  async function handleEditDoc(doc: EditingDocument) {
    setEditingDocument(doc);
    setActiveView("editor");
  }

  async function handleSessionCreate({
    title,
    startsAt,
  }: {
    title?: string;
    startsAt?: string;
  }) {
    try {
      setSessionLoading(true);
      setSessionError(undefined);

      const result = await sessionApi.create({ title, startsAt });
      console.log(result);
      toast.success("Session created", {
        description: result?.title || "Your session has been scheduled.",
        id: `session-created-${result?.id ?? Date.now()}`,
      });
    } catch (error: any) {
      setSessionError(error.message ?? "Failed to create session");
      toast.error(error.message ?? "Failed to create session", { id: "session-create-error" });
    } finally {
      setSessionLoading(false);
    }
  }

  return (
    <>
      <Toaster
        position="top-right"
        richColors
        closeButton
        visibleToasts={2}
        toastOptions={{ duration: 2500 }}
      />
      <SessionLiveNotifier enabled={!!currentUser} />
      <SidebarProvider>
        <Sidebar>
          <SidebarHeader></SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroup>
                <Button onClick={() => setActiveView("list")}>Documents</Button>
                <Button onClick={() => setActiveView("editor")}>Editor</Button>
                <Button onClick={() => setActiveView("tiptap")}>TipTap</Button>
                <Button onClick={() => setActiveView("excalidraw")}>
                  Excalidraw
                </Button>
                <Button onClick={() => setOpen(true)}>Create session</Button>

                <CreateSessionDialog
                  open={open}
                  onOpenChange={setOpen}
                  onCreate={handleSessionCreate}
                  loading={sessionLoading}
                  error={sessionError}
                />
                <Button onClick={() => setActiveView("sessions")}>
                  Sessions
                </Button>
                <Button onClick={() => setActiveView("login")}>Login</Button>
                <Button onClick={() => setActiveView("register")}>
                  Register
                </Button>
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
              <div className="ml-auto flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </div>
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="bg-muted/50 mx-auto overflow-auto flex-1 w-full max-w-7xl rounded-xl p-4">
              {activeView === "editor" &&
                (editingDocument ? (
                  <EditorView
                    document={editingDocument}
                    onClose={() => {
                      setEditingDocument(null);
                      setActiveView(null);
                    }}
                    isOwner={editingDocument.isOwner !== false}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted-foreground">
                    <p className="text-lg">Select a document first</p>
                  </div>
                ))}
              {activeView === "tiptap" && <TipTapPage />}
              {activeView === "excalidraw" && <ExcalidrawPage />}
              {activeView === "list" && <DocList onEdit={handleEditDoc} />}
              {activeView === "sessions" && (
                <SessionsPage meId={currentUser?.id ?? ""} onEdit={handleEditDoc} />
              )}
              {activeView === "login" && (
                <LoginForm
                  onLogin={handleLogin}
                  loading={loginLoading}
                  error={loginError}
                  success={loginSuccess}
                />
              )}
              {activeView === "register" && (
                <RegisterForm
                  onRegister={handleRegister}
                  loading={registerLoading}
                  error={registerError}
                />
              )}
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
