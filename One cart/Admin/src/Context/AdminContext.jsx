import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authDataContext } from "./AuthContext";

// eslint-disable-next-line react-refresh/only-export-components
export const adminDataContext = createContext();

function AdminContext({ children }) {
  const [adminData, setAdminData] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const { serverUrl } = useContext(authDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const fetchAdminSession = useCallback(() => {
    return axios.get(`${apiBase}/api/user/getadmin`, {
      withCredentials: true,
    });
  }, [apiBase]);

  const getAdmin = useCallback(async () => {
    try {
      const result = await fetchAdminSession();
      setAdminData(result.data);
      return result.data;
    } catch {
      setAdminData(null);
      return null;
    } finally {
      setCheckingAuth(false);
    }
  }, [fetchAdminSession]);

  useEffect(() => {
    let active = true;
    fetchAdminSession()
      .then((result) => {
        if (active) setAdminData(result.data);
      })
      .catch(() => {
        if (active) setAdminData(null);
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [fetchAdminSession]);

  const value = {
    adminData,
    setAdminData,
    getAdmin,
    checkingAuth,
  };

  return (
    <adminDataContext.Provider value={value}>
      {children}
    </adminDataContext.Provider>
  );
}

export default AdminContext;
