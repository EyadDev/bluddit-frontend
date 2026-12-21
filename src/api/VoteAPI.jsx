import { API_URL } from "./config";
import { GetAuthToken, GetCurrentUserId, SignOut } from "./AuthAPI";
import { invalidateRequest } from "./requestCache";

function clearVotesCache() {
    invalidateRequest(`votes:${GetCurrentUserId() ?? ''}:`);
}

function getAuthHeaders(includeJson = false){
    const token = GetAuthToken();
    if (!token) {
        const expired = sessionStorage.getItem("authToken");
        if (expired) SignOut(expired);
        throw new Error("Log in again to vote.");
    }

    return {
        ...(includeJson ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
    };
}

async function checkVoteResponse(response, token) {
    if (response.status === 401) {
        SignOut(token);
        throw new Error("Your session expired. Log in again to vote.");
    }
    if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Could not save your vote (" + response.status + ").");
    }
}

export async function CreateVote(postId, value, commentId = null){
    const headers = getAuthHeaders(true);
    const response = await fetch(`${API_URL}/votes`, {
        method: "POST",
        headers,
        body: JSON.stringify(commentId == null ? { postId, value } : { commentId, value }),
    });

    await checkVoteResponse(response, headers.Authorization.slice(7));

    const data = await response.json();
    clearVotesCache();
    return data.id;
}

export async function UpdateVote(id, value){
    const headers = getAuthHeaders(true);
    const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ voteId: id, value }),
    });

    await checkVoteResponse(response, headers.Authorization.slice(7));

    clearVotesCache();
    return true;
}

export async function DeleteVote(id){
    const headers = getAuthHeaders();
    const response = await fetch(`${API_URL}/votes/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers,
    });

    await checkVoteResponse(response, headers.Authorization.slice(7));

    clearVotesCache();
    return true;
}