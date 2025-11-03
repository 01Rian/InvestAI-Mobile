import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../store";

export const useAuth = () => {
  const { accessToken, user, loading } = useSelector((state: RootState) => state.auth);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  return {
    isAuthenticated: !!accessToken,
    user,
    loading,
    isReady,
  };
};
