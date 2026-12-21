import { API_URL } from "./config";

function getAuthHeaders(includeJson = false){
    const token = sessionStorage.getItem("authToken");
    if (!token) throw new Error("You must be logged in to vote.");

    return {
        ...(includeJson ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
    };
}

export async function CreateVote(postId, value){
    const response = await fetch(`${API_URL}/votes`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ postId, value }),
    });

    if (!response.ok) throw new Error(`Vote creation failed: ${response.status}`);

    const data = await response.json();
    return data.id;
}

export async function UpdateVote(id, voteId, value){
    const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ voteId, value }),
    });

    if (!response.ok) throw new Error(`Vote update failed: ${response.status}`);

    return true;
}

export async function DeleteVote(id){
    const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error(`Vote deletion failed: ${response.status}`);

    return true;
}