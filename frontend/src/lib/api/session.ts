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

export type SubscriptionStatus = "subscribed" | "cancelled";

export type SubscriptionResponse = {
  message?: string;
  subscription?: {
    id: string;
    sessionId: string;
    userId: string;
    status: SubscriptionStatus;
    createdAt: string;
    updatedAt: string;
  };
};

export type UpdateJoinLinkResponse = { message: string };

export type StartSessionResponse = {
  message: string;
  session: {
    id: string;
    status: "live";
    startedAt: string;
  };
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

async function subscribe(sessionId: string): Promise<SubscriptionResponse> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions/${sessionId}/subscribe`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || text || `HTTP ${response.status}`);
  }

  return (data ?? {}) as SubscriptionResponse;
}

async function unsubscribe(sessionId: string): Promise<SubscriptionResponse> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions/${sessionId}/unsubscribe`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || text || `HTTP ${response.status}`);
  }

  return (data ?? {}) as SubscriptionResponse;
}

async function updateJoinLink(sessionId: string, joinLink: string): Promise<{ message: string }> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions/${sessionId}/join-link`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ joinLink }),
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || text || `HTTP ${response.status}`);
  }

  return data;
}

async function start(sessionId: string): Promise<{
  message: string;
  session: { id: string; status: "live"; startedAt: string };
}> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions/${sessionId}/start`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || text || `HTTP ${response.status}`);
  }

  return data;
}

async function getDocument(sessionId: string): Promise<{
  id: string;
  title: string;
  kind: "richtext" | "diagram";
  format: string;
  content: any;
  text?: string;
  sessionId: string;
  isOwner: boolean;
}> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions/${sessionId}/document`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || text || `HTTP ${response.status}`);
  }

  return data;
}

async function end(sessionId: string, documentContent: any): Promise<{
  message: string;
  session: { id: string; status: "ended"; endedAt: string };
  documentCopies: Array<{ userId: string; documentId: string }>;
}> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");

  const response = await fetch(`${API_URL}/api/sessions/${sessionId}/end`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ documentContent }),
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || text || `HTTP ${response.status}`);
  }

  return data;
}

export { create, list, subscribe, unsubscribe, updateJoinLink, start, getDocument, end };