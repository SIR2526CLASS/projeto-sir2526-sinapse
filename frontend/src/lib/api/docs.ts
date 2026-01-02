const API_URL = import.meta.env.VITE_API_URL;

export type DocCreateInput = {
    title: string;
    kind: "richtext" | "diagram";
    format: string;
    content: any;
    topic?: string;
};

export type DocCreateResponse = {
    id: string;
    title: string;
    kind: string;
    format: string;
    topic?: string;
    createdAt: string;
    updatedAt: string;
};

export type DocGetResponse = {
    id: string;
    title: string;
    kind: string;
    format: string;
    topic?: string;
    content: any;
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

export { create, list }