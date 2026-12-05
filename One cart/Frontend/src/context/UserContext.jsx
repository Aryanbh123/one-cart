import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authDataContext } from "./authContext";

// eslint-disable-next-line react-refresh/only-export-components
export const userDataContext = createContext();

function UserContext({ children }) {
  const [userData, setUserData] = useState(null);
  const { serverUrl } = useContext(authDataContext) || {};
  const apiBase = serverUrl || import.meta.env.VITE_API_URL || "";

  const fetchCurrentUser = useCallback(() => {
    return axios.get(`${apiBase}/api/user/getcurrentuser`, {
      withCredentials: true,
    });
  }, [apiBase]);

  const getCurrentuser = useCallback(async () => {
    try {
      const result = await fetchCurrentUser();
      setUserData(result.data);
      return result.data;
    } catch {
      setUserData(null);
      return null;
    }
  }, [fetchCurrentUser]);

  useEffect(() => {
    let active = true;
    fetchCurrentUser()
      .then((result) => {
        if (active) setUserData(result.data);
      })
      .catch(() => {
        if (active) setUserData(null);
      });

    return () => {
      active = false;
    };
  }, [fetchCurrentUser]);

  const value = {
    userData,
    setUserData,
    getCurrentuser,
  };

  return (
    <userDataContext.Provider value={value}>
      {children}
    </userDataContext.Provider>
  );
}

export default UserContext;
