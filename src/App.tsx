import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { OnboardingPage } from './pages/onboarding';
import { GardenPage } from './pages/garden';
import { EmbedPage } from './pages/embed';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/garden" element={<GardenPage />} />
        <Route path="/embed" element={<EmbedPage />} />
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    </Router>
  );
}
