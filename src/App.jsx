import React, { useState, useEffect } from "react";
import {Routes, Route} from "react-router-dom";

import verifyToken from "./utilities/verify_token.js";

// import Cookies from "js-cookie";

import Activities from './pages/Admin/Activities/Activities.jsx';
import Dashboard from './pages/Admin/Dashboard/Dashboard.jsx';
import Tables from './pages/Admin/Tables/Tables.jsx';

import Home from './pages/Common/Home/Home.jsx';
import Login from './pages/Common/Login/Login.jsx';
import Profile from './pages/Common/Profile/Profile.jsx';
import Settings from './pages/Common/Settings/Settings.jsx';
import Contact from './pages/Common/Contact/Contact.jsx';
import About from './pages/Common/About/About.jsx';

import E404NotFound from './pages/Error/E404NotFound/E404NotFound.jsx';


function App() {
  const [token, setToken] = useState(null); // jsonwebtoken (header, payload or data, signature or secret?)
  // const [activeUserGuid, setActiveUserGuid] = useState(null); // guid in this case

  // console.log(Cookies.remove("jwt"))
  // console.log(Cookies.get("jwt"))

  useEffect(() => {
    const data = verifyToken();
    if(data) {
      setToken(data.token);
      // setActiveUserGuid(data.userId);
    } else if(data == null) {
      setToken(null);
      // setActiveUserGuid(null);
      // alert user for login
    } else if(data == false) {
      setToken(null);
      // setActiveUserGuid(null);
    } else {
      // temporary for safety if there is another possiblity
    };
  }, []);

  return (
    <>
      <Routes>
        {/* ADMIN ROUTES */}
        <Route path="/admin/activities" element={token ? <Activities /> : <Login />} />
        <Route path="/admin/dashboard" element={token ? <Dashboard /> : <Login />} />
        <Route path="/admin/tables" element={token ? <Tables /> : <Login />} />
        
        {/* COMMON ROUTES */}
        <Route path="/settings" element={token ? <Settings /> : <Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/about" element={<About />} />
        <Route path="/" element={token ? <Home /> : <Login />} />
        
        {/* ERROR ROUTES */}
        <Route path="*" element={<E404NotFound />} />
      </Routes>
    </>
  );
};

export default App;
