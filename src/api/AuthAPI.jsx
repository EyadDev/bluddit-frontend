import { API_URL } from "./config";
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