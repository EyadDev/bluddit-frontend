import { API_URL } from "./config";

export async function GetPosts(sortBy, order, num){
    try{
        const query = new URLSearchParams();

        if (sortBy) query.append("sortBy", sortBy);
        if (order !== undefined && order !== null) query.append("order", order);
        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `${API_URL}/posts${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get posts: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetPostData(id){
    try{
        const response = await fetch(`${API_URL}/posts/${encodeURIComponent(id)}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get post: ${response.status}`);

        return data.result;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function SearchPosts(name, num){
    try{
        const query = new URLSearchParams({ name });

        if (num !== undefined && num !== null) query.append("num", num);

        const response = await fetch(`${API_URL}/posts/search?${query.toString()}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Post search failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetPostVotes(id){
    try{
        const response = await fetch(`${API_URL}/posts/${encodeURIComponent(id)}/votes`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get post votes: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetPostComments(id, sortBy, order){
    try{
        const query = new URLSearchParams();

        if (sortBy) query.append("sortBy", sortBy);
        if (order !== undefined && order !== null) query.append("order", order);

        const queryString = query.toString();
        const url = `${API_URL}/posts/${encodeURIComponent(id)}/comments${queryString ? `?${queryString}` : ""}`;
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get post comments: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function CreatePost(communityId, title, body){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/posts`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ communityId, title, body }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Post creation failed: ${response.status}`);

        return data.post;
    }
    catch(e){
        console.log(e);
    }
}

export async function UpdatePost(id, title, body){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/posts/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ title, body }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Post update failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}

export async function DeletePost(id){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`${API_URL}/posts/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Post deletion failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}