import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { initializeSampleData } from './data/sampleData';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import MaternalRegistration from './components/MaternalRegistration';
import BeneficiaryDetails from './components/BeneficiaryDetails';
import RelocationTracking from './components/RelocationTracking';
import BirthWaitingHome from './components/BirthWaitingHome';
import FieldSurvey from './components/FieldSurvey';
import Analytics from './components/Analytics';
import DistrictMap from './components/DistrictMap';
import BloodBank from './components/BloodBank';
import Reports from './components/Reports';
import Operations from './components/Operations';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 992);
  const [globalSearch, setGlobalSearch] = useState('');
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  useEffect(() => {
    initializeSampleData();
  }, []);

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const closeSidebarOnMobile = () => {
    if (window.innerWidth < 992) {
      setSidebarOpen(false);
    }
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        {isLandingPage ? (
          <Routes>
            <Route path="/" element={<LandingPage />} />
          </Routes>
        ) : (
          <div className="app-container">
            <Navbar
              sidebarOpen={sidebarOpen}
              toggleSidebar={toggleSidebar}
              globalSearch={globalSearch}
              setGlobalSearch={setGlobalSearch}
            />
            <Sidebar isOpen={sidebarOpen} onClose={closeSidebarOnMobile} />
            <div
              className={`sidebar-backdrop ${sidebarOpen ? 'show' : ''}`}
              onClick={() => setSidebarOpen(false)}
            />
            <main className={`main-content ${sidebarOpen ? '' : 'sidebar-closed'}`}>
              <div className="content-wrapper">
                <Routes>
                  <Route path="/home" element={<Home />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/registration" element={<MaternalRegistration globalSearch={globalSearch} />} />
                  <Route path="/beneficiaries" element={<BeneficiaryDetails globalSearch={globalSearch} />} />
                  <Route path="/tracking" element={<RelocationTracking />} />
                  <Route path="/bwh" element={<BirthWaitingHome />} />
                  <Route path="/survey" element={<FieldSurvey />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/map" element={<DistrictMap />} />
                  <Route path="/blood-bank" element={<BloodBank />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/operations" element={<Operations />} />
                </Routes>
              </div>
              <Footer />
            </main>
          </div>
        )}
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
