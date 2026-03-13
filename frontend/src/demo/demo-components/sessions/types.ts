export type SessionStatus = "scheduled" | "live" | "ended" | "cancelled";

export type SessionListItem = {
  id: string;
  hostUserId: string;
  title: string;
  startsAt: string | null;
  status: SessionStatus;
  startedAt: string | null;
  createdAt: string;
  updatedAt: string;
  subscriberCount?: number;
};

export type SubscriptionsMap = Record<string, boolean>;
