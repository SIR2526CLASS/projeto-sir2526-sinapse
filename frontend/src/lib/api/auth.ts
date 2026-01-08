const API_URL = import.meta.env.VITE_API_URL;

export type LoginResponse = {
    token: string;
    user?: { id: string; email: string; name?: string };
};

async function login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) throw new Error(data?.message || text || `HTTP ${response.status}`);
    return data as { token: string; user?: any };
}

async function register(name: string, email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) throw new Error(data?.message || text || `HTTP ${response.status}`);
    return data as { token: string; user?: any };
}

async function me(): Promise<{ id: string; email: string }> {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Not logged in");

    const response = await fetch(`${API_URL}/api/auth/me`, {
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

    return data.user;
}

export { login, register, me }