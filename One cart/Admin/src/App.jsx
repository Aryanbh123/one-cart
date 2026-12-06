import { useContext, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Nav from "./components/Nav";
import Sidebar from "./components/Sidebar";
import { adminDataContext } from "./Context/AdminContext";
import Add from "./pages/Add";
import Home from "./pages/Home";
import List from "./pages/List";
import Login from "./pages/Login";
import Orders from "./pages/Orders";

function App() {
  const { adminData, checkingAuth } = useContext(adminDataContext) || {};
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="flex items-center gap-3 rounded-full bg-white border border-[#081B20]/10 px-5 py-3 shadow-xs">
          <span className="h-2.5 w-2.5 rounded-full bg-[#F97316] animate-pulse" />
          <span className="text-sm font-semibold text-[#081B20]">
            Loading One Cart Admin...
          </span>
        </div>
      </div>
    );
  }

  if (!adminData) {
    return <Login />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#081B20]">
      <Nav
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
      />

      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/add" element={<Add />} />
            <Route path="/list" element={<List />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
