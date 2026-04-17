import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Jobs from './pages/Jobs';
import Events from './pages/Events';
import Tourism from './pages/Tourism';
import Shops from './pages/Shops';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import CommunityForum from './pages/CommunityForum';
import AdminPanel from './pages/AdminPanel';
import ApplyContributor from './pages/ApplyContributor';
import ContributorApplications from './pages/ContributorApplications';
import RegisterShop from './pages/RegisterShop';
import { Toaster } from 'react-hot-toast';
import Profile from './pages/Profile';
import Contributors from './pages/Contributors';  // ← add this
import Vote from './pages/Vote';
import { AuthProvider } from './hooks/useAuth';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/news" element={<News />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/events" element={<Events />} />
        <Route path="/tourism" element={<Tourism />} />
        <Route path="/shops" element={<Shops />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forum" element={<CommunityForum />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/apply-contributor" element={<ApplyContributor />} />
        <Route path="/admin/contributor-applications" element={<ContributorApplications />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/shops/register" element={<RegisterShop />} />
        <Route path="/contributors" element={<Contributors />} />  {/* ← add this */}
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/vote/:id" element={<Vote />} />
        </Routes>
        <Toaster />
      </Router>
    </AuthProvider>
  );
}

export default App;