import UserAvatar from './UserAvatar'
import { Link } from 'react-router'

export default function CommunitySidebar({
  name,
  description,
  memberCount,
  rules,
  ownerName,
  ownerId,
  ownerImage,
}) {
  const displayedRules = Array.isArray(rules) ? rules.filter(Boolean) : []

  return (
    <aside className="community-sidebar" aria-label={`${name} information`}>
      <section className="community-sidebar__section">
        <h2>{name}</h2>
        <p>{description}</p>
        <p className="community-sidebar__member-count">
          <strong>{memberCount}</strong> members
        </p>
      </section>

      {displayedRules.length > 0 && <section className="community-sidebar__section">
        <h2>Community rules</h2>
        <ol className="community-sidebar__rules">
          {displayedRules.map((rule, index) => (
            <li key={rule}>
              <span>{index + 1}.</span> {rule}
            </li>
          ))}
        </ol>
      </section>}

      <section className="community-sidebar__section community-sidebar__owner">
        <h2>Community owner</h2>
        <div className="community-sidebar__owner-profile">
          <UserAvatar alt={`${ownerName} profile`} src={ownerImage} profileId={ownerId} />
          {ownerId ? (
            <Link to={`/profile/${encodeURIComponent(ownerId)}`}>{ownerName}</Link>
          ) : <span>{ownerName}</span>}
        </div>
      </section>
    </aside>
  )
}
