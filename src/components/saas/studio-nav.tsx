"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./studio-icons";

export default function StudioNav() {
  const pathname = usePathname();
  const store = pathname.startsWith("/s/");
  if (store) return null;
  const tabs = [
    { href: "/", label: "Beranda", icon: "home", active: pathname === "/" },
    { href: "/#layanan", label: "Layanan", icon: "grid", active: false },
    { href: "/dashboard", label: "Dashboard", icon: "bag", active: pathname === "/dashboard" },
    { href: "/masuk", label: "Akun", icon: "user", active: pathname === "/masuk" },
  ] as const;
  return <nav className="q-bottom" aria-label="Navigasi utama seluler">
    {tabs.map(tab => <Link key={tab.href} href={tab.href} aria-current={tab.active ? "page" : undefined}><span><Icon name={tab.icon}/></span>{tab.label}</Link>)}
  </nav>;
}
