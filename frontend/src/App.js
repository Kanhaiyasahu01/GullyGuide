import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import News from './pages/News';
import Jobs from './pages/Jobs';
import Events from './pages/Events';
import Tourism from './pages/Tourism';
import About from './pages/About';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import CommunityForum from './pages/CommunityForum';
import AdminPanel from './pages/AdminPanel';
import ApplyContributor from './pages/ApplyContributor';
import ContributorApplications from './pages/ContributorApplications';
import Profile from './pages/Profile';
import { Toaster } from 'react-hot-toast';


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
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forum" element={<CommunityForum />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/apply-contributor" element={<ApplyContributor />} />
        <Route path="/admin/contributor-applications" element={<ContributorApplications />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
      <Toaster />
      </Router>
    </AuthProvider>
  );
}

export default App;