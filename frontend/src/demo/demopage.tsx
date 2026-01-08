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
import { DocList } from "./demo-components/doc-list";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { LoginForm } from "./demo-components/login-form";
import { useEffect, useState } from "react";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import type { Editor } from "@tiptap/react";

import * as docsApi from "@/lib/api/docs";
import * as authApi from "@/lib/api/auth";
import * as sessionApi from "@/lib/api/session";

import { RegisterForm } from "./demo-components/register-form";

import { CreateSessionDialog } from "@/demo/demo-components/sessions/create-session-dialog";

import SessionsPage from "@/demo/demo-components/sessions/sessions-page";

import "./demopage.css";

function DemoPage() {
  const [activeView, setActiveView] = useState<
    "tiptap" | "excalidraw" | "login" | "register" | "list" | "sessions" | null
  >(null);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [excalidrawApi, setExcalidrawApi] = useState<null | {
    getContent: () => any;
  }>(null);

  // Login component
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

      //setActiveView("tiptap");
    } catch (error: any) {
      setLoginError(error.message ?? "Login failed");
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

      //setActiveView("tiptap");
    } catch (error: any) {
      setRegisterError(error.message ?? "Register failed");
    } finally {
      setRegisterLoading(false);
    }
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
    } catch (error: any) {
      setSessionError(error.message ?? "Failed to create session");
    } finally {
      setSessionLoading(false);
    }
  }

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
                <Button onClick={() => setActiveView("list")}>Documents</Button>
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
            </div>
          </header>
          <div className="flex flex-1 flex-col gap-4 p-4">
            <div className="bg-muted/50 mx-auto h-24 w-full max-w-7xl rounded-xl">
              <Button
                onClick={async () => {
                  try {
                    const titleInput = window.prompt(
                      "Document name (leave blank for 'Untitled'):"
                    );
                    if (titleInput === null) return;
                    const title = titleInput.trim() || "Untitled";

                    const topicInput = window.prompt("Topic (optional):");
                    if (topicInput === null) return;
                    const topic = topicInput.trim() || undefined;

                    if (activeView === "tiptap") {
                      if (!editor) return;
                      const result = await docsApi.create({
                        title,
                        kind: "richtext",
                        format: "tiptap",
                        content: editor.getJSON(),
                        topic,
                      });
                      console.log(result);
                    } else if (activeView === "excalidraw") {
                      if (!excalidrawApi) return;
                      const content = excalidrawApi.getContent();
                      const result = await docsApi.create({
                        title,
                        kind: "diagram",
                        format: "excalidraw",
                        content,
                        topic,
                      });
                      console.log(result);
                    }
                  } catch (error) {
                    console.error(error);
                  }
                  //console.log(editor.getJSON());
                }}
              >
                Log content
              </Button>
            </div>
            <div className="bg-muted/50 mx-auto overflow-auto flex-1 w-full max-w-7xl rounded-xl p-4">
              {activeView === "tiptap" && (
                <SimpleEditor
                  onReady={setEditor}
                  content={{
                    type: "doc",
                    content: [
                      {
                        type: "paragraph",
                        content: [
                          {
                            type: "text",
                            text: "Bri bro bru.",
                          },
                        ],
                      },
                    ],
                  }}
                />
              )}
              {activeView === "excalidraw" && (
                <ExcalidrawWrapper onReady={(api) => setExcalidrawApi(api)} />
              )}
              {activeView === "list" && <DocList />}
              {activeView === "sessions" && (
                <SessionsPage meId={currentUser?.id ?? ""} />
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
