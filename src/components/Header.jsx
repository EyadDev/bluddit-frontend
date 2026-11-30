import UserAvatar from './UserAvatar'

export default function Header() {
  return (
      <header className="site-header">
        <div className="site-header__brand">
          <h1>bluddit</h1>
        </div>
        <div className="site-header__actions">
          <UserAvatar />
        </div>
      </header>
    ) 
}