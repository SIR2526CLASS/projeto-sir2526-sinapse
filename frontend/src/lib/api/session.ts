const API_URL = import.meta.env.VITE_API_URL;

export type SessionCreateInput = {
  title?: string;
  startsAt?: string;
};

export type SessionCreateResponse = {
  id: string;
  hostUserId: string;
  title: string;
  startsAt: string | null;
  status: "scheduled" | "live" | "ended" | "cancelled";
  startedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Session = {
  id: string;
  hostUserId: string;
  title: string;
  startsAt: string | null;
  status: "scheduled" | "live" | "ended" | "cancelled";
  startedAt: string | null;
  joinLink?: string;
  createdAt: string;
  updatedAt: string;
};

export type SessionViewer = {
  isHost: boolean;
  isSubscribed: boolean;
  canSeeJoinLink: boolean;
};

export type SessionGetResponse = {
  session: Session;
  viewer: SessionViewer;
};

async function create(session: SessionCreateInput): Promise<SessionCreateResponse> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions`, {
    method: 'POST',
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(session)
  })

  console.log(session);
  console.log("token:", token);

  if (!response) throw new Error(`Failed to create new ${session.title} session.`);
  const data = await response.json();

  return data;
}

async function list(): Promise<Session[]> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    let message = "Failed to get sessions.";
    try {
      const error = await response.json();
      if (error?.message) message = error.message;
    } catch {
      // ignore json parse errors
    }
    throw new Error(message);
  }

  const data: { sessions: Session[] } = await response.json();
  return data.sessions ?? [];
}

export { create, list };