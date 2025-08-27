"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function withAuth(Component: any) {
  return function ProtectedComponent(props: any) {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      // Executa apenas no client
      const isAuth = sessionStorage.getItem("auth");
      if (isAuth !== "true") {
        router.replace("/");
      } else {
        setLoading(false);
      }
    }, []);

    if (loading) return null;

    return <Component {...props} />;
  };
}