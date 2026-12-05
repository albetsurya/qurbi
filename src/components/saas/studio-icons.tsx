export type QurbiIcon = "home" | "grid" | "wallet" | "user" | "arrow" | "store" | "calendar" | "bag";

const icons: Record<QurbiIcon,string> = {
  home:"M3 10 12 3l9 7v10H3zM9 20v-7h6v7",
  grid:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  wallet:"M4 7h15a1 1 0 0 1 1 1v12H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13m2 7h-5a2 2 0 0 0 0 4h5",
  user:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  arrow:"M4 12h15m-6-6 6 6-6 6",
  store:"M3 9l2-5h14l2 5v2a3 3 0 0 1-4 2.8 3 3 0 0 1-5 0 3 3 0 0 1-5 0A3 3 0 0 1 3 11Zm2 5v6h14v-6M10 20v-4h4v4",
  calendar:"M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm-1 5h16M8 3v4m8-4v4m-7 8 2 2 4-4",
  bag:"M5 8h14l2 13H3Zm4 2V6a3 3 0 0 1 6 0v4",
};

export default function Icon({ name }: { name: QurbiIcon }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]}/></svg>;
}
