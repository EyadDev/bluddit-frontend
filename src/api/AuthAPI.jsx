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