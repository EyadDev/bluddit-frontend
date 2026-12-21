import { API_URL } from "./config";
import { cachedRequest, invalidateRequest } from "./requestCache";
import { GetAuthToken, SignOut } from "./AuthAPI";
import { GetUserData, UpdateUser } from "./UserAPI";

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

export function GetCommunityData(id){
    if (!id) return Promise.resolve(null);
    return cachedRequest(`community:${id}`, () => loadCommunityData(id));
}

async function loadCommunityData(id){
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

export async function UpdateCommunity(id, name, description, {
    bannerImage,
    profileImage,
    removeBannerImage,
    removeProfileImage,
    rulesList,
} = {}){
    try{
        const token = sessionStorage.getItem("authToken");
        const formData = new FormData();
        if (name !== undefined && name !== null) formData.append("name", name);
        if (description !== undefined && description !== null) formData.append("description", description);
        if (bannerImage) formData.append("bannerImage", bannerImage);
        if (profileImage) formData.append("profileImage", profileImage);
        if (removeBannerImage) formData.append("removeBannerImage", "true");
        if (removeProfileImage) formData.append("removeProfileImage", "true");
        if (Array.isArray(rulesList)) {
            formData.append("updateRules", "true");
            rulesList.forEach((rule, i) => formData.append(`rulesList[${i}]`, rule));
        }

        const response = await fetch(`${API_URL}/communities/${encodeURIComponent(id)}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || `Community update failed: ${response.status}`);
        }

        invalidateRequest(`community:${id}`);
        return data.community ?? data;
    }
    catch(e){
        console.log(e);
    }
}

export async function SetCommunityMembership(id, joined, userId) {
    const token = GetAuthToken();
    if (!token || !userId) throw new Error("Log in to update your communities.");
    const response = await fetch(`${API_URL}/communities/${encodeURIComponent(id)}/membership`, {
        method: joined ? "PUT" : "DELETE",
        headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 401) {
        SignOut(token);
        throw new Error("Your session expired. Log in again.");
    }
    if (response.ok) {
        invalidateRequest(`community:${id}`);
        invalidateRequest(`user:${userId}`);
        await GetUserData(userId);
        return joined;
    }
    if (response.status !== 404 && response.status !== 405) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || `Could not update membership (${response.status}).`);
    }
    invalidateRequest(`user:${userId}`);
    const user = await GetUserData(userId);
    if (!user) throw new Error("Could not load your account. Please try again.");
    const current = Array.isArray(user.communityMemberships) ? user.communityMemberships : [];
    const exists = current.some((membership) => String(membership.communityId) === String(id));
    if (exists === joined) return joined;
    if (!joined && current.length === 1) {
        throw new Error("The current API cannot remove your last community membership.");
    }
    const memberships = joined
        ? [...current, { communityId: id, role: 0 }]
        : current.filter((membership) => String(membership.communityId) !== String(id));
    const saved = await UpdateUser({
        username: user.username,
        biography: user.biography ?? "",
        communityMemberships: memberships,
    }, userId, true);
    if (!saved) throw new Error("Could not update your communities. Log in again or try again.");
    const savedMemberships = Array.isArray(saved.communityMemberships) ? saved.communityMemberships : [];
    if (savedMemberships.some((membership) => String(membership.communityId) === String(id)) !== joined) {
        throw new Error("The community membership was not saved. Please try again.");
    }
    invalidateRequest(`community:${id}`);
    return joined;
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

export async function CreateCommunity(name, description, {
    bannerImage,
    profileImage,
    rulesList,
} = {}){
        const token = sessionStorage.getItem("authToken");
        if (!token) throw new Error("Log in to create a community.");
        const formData = new FormData();
        formData.append("name", name);
        if (description !== undefined && description !== null) formData.append("description", description);
        if (bannerImage) formData.append("bannerImage", bannerImage);
        if (profileImage) formData.append("profileImage", profileImage);
        if (Array.isArray(rulesList)) rulesList.forEach((rule) => formData.append("rulesList", rule));

        const response = await fetch(`${API_URL}/communities`, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) throw new Error(data.message || `Community creation failed: ${response.status}`);
        if (!data.community?.id) throw new Error("The server returned no community ID.");
        return data.community?.id;
}
