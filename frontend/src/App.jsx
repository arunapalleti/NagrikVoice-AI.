
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import ComplaintTracking from "./pages/ComplaintTracking";
import AdminDashboard from "./pages/AdminDashboard";
import Settings from "./pages/settings";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/track-complaints"
          element={<ComplaintTracking />}
        />

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        {/* Settings Page */}
        <Route
          path="/settings"
          element={<Settings />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
