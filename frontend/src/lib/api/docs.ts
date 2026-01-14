const API_URL = import.meta.env.VITE_API_URL;

export type DocCreateInput = {
    title: string;
    kind: "richtext" | "diagram";
    format: string;
    content: any;
    topic?: string;
    text?: string;
    public?: boolean;
};

export type DocCreateResponse = {
    id: string;
    title: string;
    kind: string;
    format: string;
    topic?: string;
    text?: string;
    public?: boolean;
    createdAt: string;
    updatedAt: string;
};

export type DocGetResponse = {
    id: string;
    title: string;
    kind: string;
    format: string;
    topic?: string;
    text?: string;
    content: any;
    public?: boolean;
    createdAt: string;
    updatedAt: string;
};

// async function get() {
//     const response = await fetch(API_URL + '/docs')
//     const docs = await response.json();
// }

async function create(doc: DocCreateInput): Promise<DocCreateResponse> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not logged in");

    const response = await fetch(`${API_URL}/api/docs`, {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(doc)
    })

    console.log(doc);
    console.log("token:", token);

    if (!response) throw new Error(`Failed to create new ${doc.kind} document.`);
    const data = await response.json();

    return data;
}

async function list(): Promise<DocCreateResponse[]> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not logged in");

    const response = await fetch(`${API_URL}/api/docs`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });

    if (!response.ok) throw new Error(`Failed to fetch documents: HTTP ${response.status}`);

    const data = await response.json();
    return data as DocCreateResponse[];
}

async function listPublic(): Promise<DocCreateResponse[]> {
    const response = await fetch(`${API_URL}/api/docs/public`, {
        method: 'GET',
    });

    if (!response.ok) throw new Error(`Failed to fetch public documents: HTTP ${response.status}`);

    const data = await response.json();
    return data as DocCreateResponse[];
}

async function remove(id: string): Promise<void> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not logged in");

    const response = await fetch(`${API_URL}/api/docs/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });

    if (!response.ok) throw new Error(`Failed to delete document: HTTP ${response.status}`);
}

async function copy(id: string): Promise<DocCreateResponse> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not logged in");

    const response = await fetch(`${API_URL}/api/docs/copy/${id}`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
        }
    });

    if (!response.ok) throw new Error(`Failed to copy document: HTTP ${response.status}`);
    return await response.json();
}

async function get(id: string): Promise<DocGetResponse> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");
  const response = await fetch(`${API_URL}/api/docs/${id}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error("Failed to fetch document");
  return await response.json();
}

async function update(id: string, data: Partial<DocCreateInput>): Promise<DocGetResponse> {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Not logged in");
  
  const response = await fetch(`${API_URL}/api/docs/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) throw new Error(`Failed to update document: HTTP ${response.status}`);
  return await response.json();
}

export { create, list, remove, get, update, listPublic, copy }