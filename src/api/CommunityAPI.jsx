import { API_URL } from "./config";

export async function GetCommunities(sortBy, order, num){
    try{
        const query = new URLSearchParams();

        if (sortBy) query.append("sortBy", sortBy);
        if (order !== undefined && order !== null) query.append("order", order);
        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `${API_URL}/communities${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get communities: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetCommunityData(id){
    try{
        const response = await fetch(`${API_URL}/communities/${encodeURIComponent(id)}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get community (${response.status})`);

        return data.result;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetCommunityPosts(id, sortBy, order){
    try{
        const query = new URLSearchParams();

        if (sortBy) query.append("sortBy", sortBy);
        if (order !== undefined && order !== null) query.append("order", order);

        const queryString = query.toString();
        const url = `${API_URL}/communities/${encodeURIComponent(id)}/posts${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get community posts: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function UpdateCommunity(id, name, description){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/communities/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name, description }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `Community update failed: ${response.status}`);
        }
    }
    catch(e){
        console.log(e);
    }
}

export async function DeleteCommunity(id){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/communities/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Community deletion failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}

export async function CreateCommunity(name, description){
    try{
        const token = sessionStorage.getItem("authToken");

        const response = await fetch(`${API_URL}/communities`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name, description }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Community creation failed: ${response.status}`);

        return data.id;
    }
    catch(e){
        console.log(e);
    }
}