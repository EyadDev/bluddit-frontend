import { API_URL } from "./config";

export async function CreateVote(postId, value){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/votes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ postId, value }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Vote creation failed: ${response.status}`);

        return data.id;
    }
    catch(e){
        console.log(e);
    }
}

export async function UpdateVote(id, voteId, value){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ voteId, value }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `Vote update failed: ${response.status}`);
        }
    }
    catch(e){
        console.log(e);
    }
}

export async function DeleteVote(id){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Vote deletion failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}