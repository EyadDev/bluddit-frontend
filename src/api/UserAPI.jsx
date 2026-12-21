import { API_URL } from "./config";
import { Login } from "./AuthAPI";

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

export async function GetUserData(id){
    try{
        const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get user: ${response.status}`);

        return data.result;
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

export async function GetUserVotes(id, num){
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

export async function UpdateUser(id, username, biography, {
    profileImage,
    removeProfileImage,
    communityMemberships,
    isAdmin,
} = {}){
    try{
        const token = sessionStorage.getItem("authToken");
        const formData = new FormData();
        formData.append("username", username);
        if (biography !== undefined && biography !== null) formData.append("biography", biography);
        if (profileImage) formData.append("profileImage", profileImage);
        if (removeProfileImage) formData.append("removeProfileImage", "true");
        if (isAdmin !== undefined) formData.append("isAdmin", String(isAdmin));
        if (Array.isArray(communityMemberships)) {
            communityMemberships.forEach((membership, index) => {
                formData.append(`communityMemberships[${index}].communityId`, membership.communityId);
                formData.append(`communityMemberships[${index}].role`, String(membership.role));
            });
        }

        const response = await fetch(`${API_URL}/users/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `User update failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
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