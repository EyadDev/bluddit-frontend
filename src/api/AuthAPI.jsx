import { API_URL } from "./config";

function readToken(token) {
    if (!token) return null;
    try {
        const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        return JSON.parse(atob(part.padEnd(part.length + (4 - part.length % 4) % 4, "=")));
    } catch {
        return null;
    }
}

export function GetAuthToken() {
    const token = sessionStorage.getItem("authToken");
    const payload = readToken(token);
    if (!payload || (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now())) return null;
    return token;
}

export function GetCurrentUserId() {
    const payload = readToken(GetAuthToken());
    if (!payload) return null;
    const claim = Object.keys(payload).find((name) => /nameidentifier|nameid/i.test(name));
    const userId = claim ? payload[claim] : payload.sub;
    return userId ? String(userId) : null;
}

export function SignOut(expectedToken) {
    if (expectedToken && sessionStorage.getItem("authToken") !== expectedToken) return;
    sessionStorage.removeItem("authToken");
    window.dispatchEvent(new Event("auth-changed"));
}

export async function Login(username, password) {
    try {
        const response = await fetch(API_URL + "/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Login failed.");
        sessionStorage.setItem("authToken", data.token);
        window.dispatchEvent(new Event("auth-changed"));
    } catch (e) {
        console.log(e);
    }
}

export async function VerifyAuth() {
    const token = GetAuthToken();
    if (!token) return false;
    try {
        const response = await fetch(API_URL + "/auth", {
            method: "POST",
            headers: { Authorization: "Bearer " + token },
        });
        if (response.status === 401) SignOut(token);
        return response.ok;
    } catch {
        return false;
    }
}
