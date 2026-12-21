import { useNavigate } from 'react-router-dom';

export async function GetCommunityData(id){
    try{
        const response = await fetch(`https://localhost:7100/communities/${encodeURIComponent(id)}`);
        const data = await response.json();

        if (!response.ok) throw new Error(data.message || `Failed to get community (${response.status})`);

        return data.result;
    }
    catch(e){
        console.log(e);
        return null;
    }
}   

export async function CreateCommunity(name, description){
    const navigate = useNavigate();

    try
    {
        const token = sessionStorage.getItem("authToken");

        const response = await fetch(`https://localhost:7100/communities`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`,},
            body: JSON.stringify({ name, description }),
        });
    
        const data = await response.json();
    
        if (!response.ok) throw new Error(data.message || `Community creation failed: ${response.status}`);

        navigate(`https://localhost:7100/communities/${data.id}`);
    }
    catch(e){
        console.log(e);
    }
}