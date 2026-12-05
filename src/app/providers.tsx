"use client";

import { useState, useEffect, useRef } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => { /* App remains usable without PWA support. */ });
    }
  }, []);

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}><SessionCacheGuard/>{children}</QueryClientProvider>
    </SessionProvider>
  );
}

function SessionCacheGuard(){const {data,status}=useSession();const qc=useQueryClient();const last=useRef<string|undefined>(undefined);useEffect(()=>{if(status==="loading")return;const current=data?.user?.id??"guest";if(last.current!==undefined&&last.current!==current)qc.removeQueries({queryKey:["orders"]});last.current=current},[data?.user?.id,status,qc]);return null}
