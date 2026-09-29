// UserContext.js
import { getCookie } from "cookies-next";
import { useRouter } from "next/router";
import posthog from "posthog-js";
import { PostHogProvider } from "posthog-js/react";
import { createContext, useContext, useEffect, useState } from "react";

const UserContext = createContext();

if (typeof window !== "undefined" && process.env.NEXT_PUBLIC_POSTHOG) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG);
}

export const SessionProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUserProfile = async () => {
    const token = getCookie("session");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/v1/auth/profile`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }).then((r) => r.json());

      if (res && res.user) {
        setUser(res.user);
      } else {
        if (!router.pathname.startsWith("/auth") && router.pathname !== "/submit") {
          router.push("/auth/login");
        }
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      fetchUserProfile();
    }
  }, [router.pathname]);

  return process.env.NEXT_PUBLIC_ENVIRONMENT === "production" &&
    process.env.NEXT_PUBLIC_TELEMETRY === "1" ? (
    <UserContext.Provider value={{ user, setUser, loading, fetchUserProfile }}>
      <PostHogProvider client={posthog}>{children}</PostHogProvider>
    </UserContext.Provider>
  ) : (
    <UserContext.Provider value={{ user, setUser, loading, fetchUserProfile }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
