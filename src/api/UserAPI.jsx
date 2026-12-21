import { API_URL } from "./config";
import { GetAuthToken, GetCurrentUserId, Login, SignOut } from "./AuthAPI";
import { cachedRequest, invalidateRequest } from "./requestCache";
import { getStoredUser, getUserRevision, storeUser } from "./userStore";

export async function GetUsers(sortBy, order, num){
    try{
        const query = new URLSearchParams();

        if (sortBy) query.append("sortBy", sortBy);
        if (order !== undefined && order !== null) query.append("order", order);
        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `${API_URL}/users${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get users: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export function GetUserData(id){
    if (!id) return Promise.resolve(null);
    return cachedRequest(`user:${id}`, () => loadUserData(id));
}

async function loadUserData(id){
    try{
        const revision = getUserRevision(id);
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get user: ${response.status}`);

        if (getUserRevision(id) === revision) storeUser(id, data.result);
        return getStoredUser(id);
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetUserPosts(id, num){
    try{
        const query = new URLSearchParams();

        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `${API_URL}/users/${encodeURIComponent(id)}/posts${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get user posts: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export function GetUserVotes(id, num){
    if (!id) return Promise.resolve([]);
    return cachedRequest(`votes:${id}:${num ?? ''}`, () => loadUserVotes(id, num));
}

async function loadUserVotes(id, num){
    try{
        const query = new URLSearchParams();

        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `${API_URL}/users/${encodeURIComponent(id)}/votes${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get user votes: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetUserComments(id, num){
    try{
        const query = new URLSearchParams();

        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `${API_URL}/users/${encodeURIComponent(id)}/comments${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get user comments: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function Register(username, password){
    try{
        const response = await fetch(`${API_URL}/users`, {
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

export async function UpdateUser(userData, userId = GetCurrentUserId(), throwOnError = false){
    const token = GetAuthToken();
    if (!token || !userId) return null;
 
    try{
        const username = userData.username?.trim() ?? "";
        if (username.length < 3 || username.length > 30) throw new Error("Username must be 3 to 30 characters.");
        if (userData.biography != null && userData.biography.length > 500) throw new Error("Biography must be 500 characters or fewer.");
        if (userData.profileImage && userData.removeProfileImage) throw new Error("Choose either a profile image or removal.");
        if (userData.isAdmin !== undefined) {
            const actor = await GetUserData(GetCurrentUserId());
            if (!actor?.isAdministrator) throw new Error("Only administrators can change administrator status.");
        }
        const formData = new FormData();
        formData.append("username", username);
        if (userData.biography !== undefined) formData.append("biography", userData.biography ?? "");
 
        if (Array.isArray(userData.communityMemberships)) {
            if (userData.communityMemberships.length === 0) {
                formData.append("clearCommunityMemberships", "true");
            } else {
                userData.communityMemberships.forEach((membership, i) => {
                    formData.append(`communityMemberships[${i}].communityId`, membership.communityId);
                    formData.append(`communityMemberships[${i}].role`, membership.role);
                });
            }
        }
 
        if (userData.isAdmin !== undefined) formData.append("isAdmin", String(userData.isAdmin));
        if (userData.profileImage) formData.append("profileImage", userData.profileImage);
        if (userData.removeProfileImage) formData.append("removeProfileImage", "true");
 
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(userId)}`, {
            method: "PUT",
            headers: { Authorization: `Bearer ${token}` },
            body: formData
        });
 
        if (response.status === 401) {
            SignOut(token);
            if (throwOnError) throw new Error("Your session expired. Log in again.");
            return null;
        }
        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.message || `Could not save account changes (server returned ${response.status}).`);
        }
 
        const data = await response.json();
        invalidateRequest(`user:${userId}`);
        storeUser(userId, data);
        return data;
    }
    catch(e){
        if (throwOnError) throw e;
        console.log(e);
        return null;
    }
}

export async function ChangeUserPassword(id, currentPassword, newPassword){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}/password`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ currentPassword, newPassword }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Password change failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}

export async function DeleteUser(id){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `User deletion failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}
