import { Routes, Route, Navigate } from 'react-router-dom';

// Pages
import Landing         from './pages/Landing.jsx';
import Dashboard       from './pages/Dashboard.jsx';
import Search          from './pages/Search.jsx';
import ProjectDetail   from './pages/ProjectDetail.jsx';
import Profile         from './pages/Profile.jsx';
import Onboarding      from './pages/Onboarding.jsx';
import Matching        from './pages/Matching.jsx';
import Messages        from './pages/Messages.jsx';
import Payments        from './pages/Payments.jsx';
import NDA             from './pages/NDA.jsx';
import Disputes        from './pages/Disputes.jsx';
import Analytics       from './pages/Analytics.jsx';
import Settings        from './pages/Settings.jsx';
import Pricing         from './pages/Pricing.jsx';
import Community       from './pages/Community.jsx';
import TechTransfer    from './pages/TechTransfer.jsx';
import InvestorPortal  from './pages/InvestorPortal.jsx';
import Institutions    from './pages/Institutions.jsx';
import Leadership      from './pages/Leadership.jsx';
import Wellbeing       from './pages/Wellbeing.jsx';
import Impact          from './pages/Impact.jsx';
import Admin           from './pages/Admin.jsx';
import NotFound        from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"                  element={<Landing />} />
      <Route path="/pricing"           element={<Pricing />} />
      <Route path="/impact"            element={<Impact />} />

      {/* Onboarding */}
      <Route path="/onboarding"        element={<Onboarding />} />

      {/* App — authenticated */}
      <Route path="/dashboard"         element={<Dashboard />} />
      <Route path="/search"            element={<Search />} />
      <Route path="/matching"          element={<Matching />} />
      <Route path="/projects/:id"      element={<ProjectDetail />} />
      <Route path="/profile/:id"       element={<Profile />} />
      <Route path="/messages"          element={<Messages />} />
      <Route path="/payments"          element={<Payments />} />
      <Route path="/nda"               element={<NDA />} />
      <Route path="/disputes"          element={<Disputes />} />
      <Route path="/analytics"         element={<Analytics />} />
      <Route path="/settings"          element={<Settings />} />
      <Route path="/community"         element={<Community />} />

      {/* Modules */}
      <Route path="/tech-transfer/*"   element={<TechTransfer />} />
      <Route path="/investors/*"       element={<InvestorPortal />} />
      <Route path="/institutions/*"    element={<Institutions />} />
      <Route path="/leadership"        element={<Leadership />} />
      <Route path="/wellbeing"         element={<Wellbeing />} />

      {/* Admin */}
      <Route path="/admin/*"           element={<Admin />} />

      {/* Fallback */}
      <Route path="/404"               element={<NotFound />} />
      <Route path="*"                  element={<Navigate to="/404" replace />} />
    </Routes>
  );
}
