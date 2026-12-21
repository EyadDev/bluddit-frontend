import { Login } from "./AuthAPI";

export async function Register(username, password){
    try{
        const response = await fetch(`https://localhost:7100/users`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Registration failed: ${response.status}`);

        await Login(username, password);
    }
    catch(e){
        console.log(e);
    }
}