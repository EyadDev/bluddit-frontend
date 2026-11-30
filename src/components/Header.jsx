import ProfileIcon from './ProfileIcon'

export default function Header() {
  return (
    <div className="Header"> 
        <div className="LeftAligned">
            <h1 className="SiteName"> bluddit </h1>      
        </div>
        <div className="RightAligned">
            <ProfileIcon/>
        </div>   
    </div>
    ) 
}