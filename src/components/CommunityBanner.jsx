import communityBannerImage from '../assets/banner.png'

export default function CommunityBanner({ bannerURI }) {
  return (
    <img
      className="community-banner"
      src={bannerURI || communityBannerImage}
      alt="Community banner"
    />
  )
}