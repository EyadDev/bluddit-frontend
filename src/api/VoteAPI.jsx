import { API_URL } from "./config";
import { GetCurrentUserId } from "./AuthAPI";
import { invalidateRequest } from "./requestCache";

function clearVotesCache() {
    invalidateRequest(`votes:${GetCurrentUserId() ?? ''}:`);
}

function getAuthHeaders(includeJson = false){
    const token = sessionStorage.getItem("authToken");
    if (!token) throw new Error("You must be logged in to vote.");

    return {
        ...(includeJson ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
    };
}

export async function CreateVote(postId, value, commentId = null){
    const response = await fetch(`${API_URL}/votes`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(commentId == null ? { postId, value } : { postId, commentId, value }),
    });

    if (!response.ok) throw new Error(`Vote creation failed: ${response.status}`);

    const data = await response.json();
    clearVotesCache();
    return data.id;
}

export async function UpdateVote(id, voteId, value){
    const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ voteId, value }),
    });

    if (!response.ok) throw new Error(`Vote update failed: ${response.status}`);

    clearVotesCache();
    return true;
}

export async function DeleteVote(id){
    const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
    });

    if (!response.ok) throw new Error(`Vote deletion failed: ${response.status}`);

    clearVotesCache();
    return true;
}
