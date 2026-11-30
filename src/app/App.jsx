import { Routes, Route } from 'react-router'
import '../styles/App.css'
import MainFeed from '../pages/MainFeed'
import CommunityCreatePage from '../pages/community/CommunityCreatePage'
import CommunityPage from '../pages/community/CommunityPage'
import CommunityEditPage from '../pages/community/CommunityEditPage'
import ProfilePage from '../pages/profile/ProfilePage'
import ProfileSettingsPage from '../pages/profile/ProfileSettingsPage'
import PostCreatePage from '../pages/post/PostCreatePage'
import PostPage from '../pages/post/PostPage'
import PostEditPage from '../pages/post/PostEditPage'
import SignupPage from '../pages/auth/SignupPage'
import LoginPage from '../pages/auth/LoginPage'
import Header from '../components/Header'

function App() {
  return (
    <>
      <Header/>
      <Routes>
        <Route path="/" element={<MainFeed />} />
        <Route path="/community/create" element={<CommunityCreatePage />} />
        <Route path="/community/:id" element={<CommunityPage />} />
        <Route path="/community/:id/edit" element={<CommunityEditPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/settings" element={<ProfileSettingsPage />} />
        <Route path="/profile/:id" element={<ProfilePage />} />
        <Route path="/post/create" element={<PostCreatePage />} />
        <Route path="/post/:id" element={<PostPage />} />
        <Route path="/post/:id/edit" element={<PostEditPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </>
  )
}

export default App
