import { API_URL } from "./config";

export function GetCurrentUserId(){
    const token = sessionStorage.getItem("authToken");
    if (!token) return null;

    try{
        const tokenPayload = token.split(".")[1];
        const base64 = tokenPayload.replace(/-/g, "+").replace(/_/g, "/");
        const payload = JSON.parse(atob(base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, "=")));
        const claim = Object.keys(payload).find((name) => /nameidentifier|nameid/i.test(name));
        const userId = claim ? payload[claim] : payload.sub;

        return userId ? String(userId) : null;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function Login(username, password){
    try{
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Login failed: ${response.status}`);

        sessionStorage.setItem("authToken", data.token);
    }
    catch(e){
        console.log(e);
    }
}

export async function VerifyAuth(){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/auth`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) throw new Error(`Authentication verification failed: ${response.status}`);

        return true;
    }
    catch(e){
        console.log(e);
        return false;
    }
}