//3.on the top Header user will have options icons such as:
//			a.profile notifications           NOT A BONUS OR A REQUIREMENT, hence not implemented
//b.creating a post and picking its community 
//BONUS: c.implement DMs button 

import CommunityCreatePage from '../pages/community/CommunityCreatePage'
import DMsAvatar from './DMsAvatar'
import UserAvatar from './UserAvatar'
import { Link } from 'react-router'

export default function Header() {
  return (
      <header className="site-header">
        <div className="site-header__brand">
        <Link to ="/">
        <h1>bluddit</h1>{/* pressing "logo" takes user to home page */}
        </Link>
        </div> 
        <div className="site-header__actions">
          <Link to="/profile">{/* will this route right?? */}
            <UserAvatar />
          </Link>
          
          <DMsAvatar />{/* implement later */}

          <Link to="/post/create">
           <button type="button" className="interactable button"> Create Post </button>
          </Link>
        </div>
      </header>
    ) 
} 
