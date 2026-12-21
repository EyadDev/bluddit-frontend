export async function GetComments(sortBy, order, num){
    try{
        const query = new URLSearchParams();

        if (sortBy) query.append("sortBy", sortBy);
        if (order !== undefined && order !== null) query.append("order", order);
        if (num !== undefined && num !== null) query.append("num", num);

        const queryString = query.toString();
        const url = `https://localhost:7100/comments${queryString ? `?${queryString}` : ""}`;
        
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get comments: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function GetCommentData(id){
    try{
        const response = await fetch(`https://localhost:7100/comments/${encodeURIComponent(id)}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get comment: ${response.status}`);

        return data.result;
    }
    catch(e){
        console.log(e);
        return null;
    }
}

export async function CreateComment(postId, content, parentId = null){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`https://localhost:7100/comments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ postId, parentId, content }),
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Comment creation failed: ${response.status}`);

        return data.id;
    }
    catch(e){
        console.log(e);
    }
}

export async function UpdateComment(id, postId, content){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`https://localhost:7100/comments/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ postId, content }),
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || `Comment update failed: ${response.status}`);
        }
    }
    catch(e){
        console.log(e);
    }
}

export async function DeleteComment(id){
    try{
        const token = sessionStorage.getItem("authToken");
        const response = await fetch(`https://localhost:7100/comments/${encodeURIComponent(id)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Comment deletion failed: ${response.status}`);

        return data;
    }
    catch(e){
        console.log(e);
    }
}