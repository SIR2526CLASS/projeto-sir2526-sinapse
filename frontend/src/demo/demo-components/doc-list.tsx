import React, { useEffect, useMemo, useState } from "react";
import * as docsApi from "@/lib/api/docs";
import { Button } from "@/components/ui/button";

export function DocList() {
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);

  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        setLoading(true);
        setError(undefined);
        const data = await docsApi.list();
        if (mounted) setDocs(data || []);
      } catch (err: any) {
        if (mounted) setError(err.message ?? "Failed to load documents");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  const topics = useMemo(() => {
    const setTopics = new Set<string>();
    docs.forEach((d) => {
      if (d.topic && typeof d.topic === "string" && d.topic.trim() !== "") {
        setTopics.add(d.topic);
      }
    });
    return Array.from(setTopics).sort();
  }, [docs]);

  const filtered = useMemo(() => {
    return docs.filter((d) => {
      const matchesQuery = query.trim() === "" || (d.title && d.title.toLowerCase().includes(query.toLowerCase()));
      const matchesTopic = !selectedTopic || d.topic === selectedTopic;
      return matchesQuery && matchesTopic;
    });
  }, [docs, query, selectedTopic]);

  if (loading) return <div>Loading documents...</div>;
  if (error) return <div className="text-destructive">{error}</div>;

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Your Documents</h2>
        <div className="text-sm text-muted-foreground">{filtered.length} / {docs.length}</div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 mb-4">
        <div className="flex items-center gap-2 flex-1">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name..."
            className="input input-sm w-full px-2 py-1 rounded border bg-background"
          />
          <Button size="sm" variant="ghost" onClick={() => setQuery("")}>Clear</Button>
        </div>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <select
            value={selectedTopic ?? ""}
            onChange={(e) => setSelectedTopic(e.target.value || undefined)}
            className="input input-sm px-2 py-1 rounded border bg-background"
          >
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 && <div className="text-muted-foreground">No documents found.</div>}
      <ul className="space-y-2">
        {filtered.map((d) => (
          <li
            key={d.id}
            className="flex items-center justify-between rounded-md p-2 bg-muted/20"
          >
            <div>
              <div className="font-medium">{d.title}</div>
              <div className="text-sm text-muted-foreground">{d.kind} · {d.format}{d.topic ? ` · ${d.topic}` : ""}</div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-xs text-muted-foreground">{new Date(d.updatedAt).toLocaleString()}</div>
              <Button size="sm" variant="ghost" onClick={() => navigator.clipboard.writeText(d.id)}>
                Copy ID
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
