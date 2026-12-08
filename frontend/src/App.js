import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../../frontend/src/components/Login";
import Register from "../../frontend/src/components/Register";
import VisitorList from "../../frontend/src/components/VisitorList";
import api from "../../frontend/src/api";

function App() {
  const [user, setUser] = useState(null);

  // Validate session on refresh
  useEffect(() => {
    api
      .get("/auth/session")
      .then((res) => {
        if (res.data.user) setUser(res.data.user);
      })
      .catch(() => {});
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login onLogin={setUser} />} />
        <Route path="/register" element={<Register onRegister={setUser} />} />
        <Route
          path="/visitors"
          element={user ? <VisitorList user={user} /> : <Navigate to="/login" />}
        />
        <Route path="/" element={<Navigate to="/visitors" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
