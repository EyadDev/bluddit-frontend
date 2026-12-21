import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import CommunityBanner from '../../components/CommunityBanner'
import CommunityAvatar from '../../components/CommunityAvatar'
import CommunitySidebar from '../../components/CommunitySidebar'
import PostCard from '../../components/PostCard'
import DropDown from '../../components/DropDown'
import Button from '../../components/Button'
import { GetCommunityData, GetCommunityPosts } from '../../api/CommunityAPI';
import { GetUserData, UpdateUser } from '../../api/UserAPI';
import { GetCurrentUserId } from '../../api/AuthAPI';
import '../../styles/community.css'
import '../../styles/post.css'

const POST_SORTS = {
  Top: { sortBy: 'upvotes', order: -1 },
  Bottom: { sortBy: 'upvotes', order: 1 },
  New: { sortBy: 'date', order: -1 },
  Old: { sortBy: 'date', order: 1 },
}

export default function CommunityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [community, setCommunity] = useState(null);
  const [owner, setOwner] = useState(null);
  const [posts, setPosts] = useState(null);
  const [visiblePosts, setVisiblePosts] = useState(25);
  const [postSort, setPostSort] = useState('New');
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoadingCurrentUser, setIsLoadingCurrentUser] = useState(() => Boolean(GetCurrentUserId()));
  const [isUpdatingMembership, setIsUpdatingMembership] = useState(false);
  const [membershipError, setMembershipError] = useState('');

  useEffect(() => {
    let ignore = false;
    async function loadCommunity() {
      const community = await GetCommunityData(id);
      if (ignore || !community) return;
      const owner = await GetUserData(community.ownerId);

      if (ignore) return;
      setCommunity(community);
      setOwner(owner);
    }

    loadCommunity();
    return () => { ignore = true; };
  }, [id]);

  useEffect(() => {
    let ignore = false;

    async function loadCurrentUser() {
      const userId = GetCurrentUserId();
      if (!userId) {
        setCurrentUser(null);
        setIsLoadingCurrentUser(false);
        return;
      }

      setIsLoadingCurrentUser(true);
      const user = await GetUserData(userId);
      if (ignore) return;

      setCurrentUser(user);
      setIsLoadingCurrentUser(false);
    }

    loadCurrentUser();

    return () => {
      ignore = true;
    };
  }, [id]);

  useEffect(() => {
    let ignore = false;
    async function loadPosts() {
      setPosts(null);
      setVisiblePosts(25);
      const { sortBy, order } = POST_SORTS[postSort];
      const posts = await GetCommunityPosts(id, sortBy, order);
      if (!ignore) setPosts(Array.isArray(posts) ? posts.filter((post) => post?.id) : []);
    }

    loadPosts();
    return () => { ignore = true; };
  }, [id, postSort]);

  const currentUserId = GetCurrentUserId();
  const communityMemberships = Array.isArray(currentUser?.communityMemberships)
    ? currentUser.communityMemberships
    : [];
  const isJoined = communityMemberships.some(
    (membership) => String(membership.communityId) === String(id),
  );

  async function handleToggleMembership() {
    if (!currentUserId) {
      navigate('/login');
      return;
    }
    if (isUpdatingMembership || isLoadingCurrentUser || !currentUser || !community) return;

    const nextMemberships = isJoined
      ? communityMemberships.filter(
          (membership) => String(membership.communityId) !== String(id),
        )
      : [...communityMemberships, { communityId: id, role: 0 }];

    setMembershipError('');
    setIsUpdatingMembership(true);

    try {
      const updatedUser = await UpdateUser({
        username: currentUser.username,
        biography: currentUser.biography ?? '',
        communityMemberships: nextMemberships,
      }, currentUserId);

      if (!updatedUser) {
        setMembershipError('Could not update your community membership. Please try again.');
        return;
      }

      const updatedUserData = typeof updatedUser === 'object' ? updatedUser : {};
      setCurrentUser((user) => ({
        ...user,
        ...updatedUserData,
        communityMemberships: Array.isArray(updatedUserData.communityMemberships)
          ? updatedUserData.communityMemberships
          : nextMemberships,
      }));
      window.dispatchEvent(new Event('membership-changed'));

      const updatedCommunity = await GetCommunityData(id);
      if (updatedCommunity) setCommunity(updatedCommunity);
    } catch (error) {
      setMembershipError(
        error instanceof Error
          ? error.message
          : 'Could not update your community membership. Please try again.',
      );
    } finally {
      setIsUpdatingMembership(false);
    }
  }

  return (
    <main className="page-shell">
      <div className="community-page">
        <CommunityBanner bannerURI={community?.bannerImageUrl} />
        <div className="community-layout">
          <div className="community-main-content">
            <div className="community-identity">
              <div className="community-identity__heading">
                <CommunityAvatar src={community?.profileImageUrl} />
                <h1>{community?.name ?? '---'}</h1>
              </div>
            </div>
            <div className="community-actions">
              <Button
                text={isUpdatingMembership ? 'Updating...' : isJoined ? 'Joined' : 'Join'}
                type="button"
                disabled={!community || isLoadingCurrentUser || isUpdatingMembership}
                onClick={handleToggleMembership}
              />
              <Button
                text="Create Post"
                type="button"
                onClick={() => navigate(`/post/create?communityId=${encodeURIComponent(id)}`)}
              />
              <DropDown
                options={['Top', 'Bottom', 'New', 'Old']}
                value={postSort}
                onChange={(event) => setPostSort(event.target.value)}
              />
            </div>
            {membershipError && <p role="alert">{membershipError}</p>}
            <section className="community-feed" aria-label="Community posts">
              {Array.isArray(posts) && posts.slice(0, visiblePosts).map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onPostDeleted={(deletedId) =>
                    setPosts((currentPosts) =>
                      Array.isArray(currentPosts)
                        ? currentPosts.filter((currentPost) => String(currentPost.id) !== String(deletedId))
                        : currentPosts,
                    )
                  }
                />
              ))}
              {Array.isArray(posts) && posts.length > visiblePosts && (
                <button className="interactable button" type="button" onClick={() => setVisiblePosts((n) => n + 25)}>
                  Load more
                </button>
              )}
            </section>
          </div>
          <div className="community-right">
            <CommunitySidebar
              name={community?.name ?? '---'}
              description={community?.description ?? '---'}
              memberCount={community?.memberCount ?? '---'}
              rules={community?.rulesList}
              ownerName={owner?.username ?? '---'}
              ownerId={owner?.id ?? community?.ownerId}
              ownerImage={owner?.profileImage ?? owner?.profileImageUrl}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
