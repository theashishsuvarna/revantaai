"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { fetchCurrentSubscription } from "@/lib/account";
import { Subscription } from "@/lib/types";
import { useUserStore } from "@/store/userStore";

type NavItem = { href: string; label: string };

const guestLinks: NavItem[] = [
  { href: "/intake", label: "Intake" }, { href: "/how-we-change", label: "How We Change" }, { href: "/clients", label: "Clients" }, { href: "/about", label: "About" }, { href: "/pricing", label: "Pricing" }, { href: "/register", label: "Register" }
];
const loggedLinksBase: NavItem[] = [
  { href: "/workspace", label: "Workspace" }, { href: "/studio/chat", label: "Chat" }, { href: "/studio/tools", label: "Tools" }, { href: "/profile", label: "Profile" }
];
const subscribedLinks: NavItem[] = [{ href: "/progress", label: "Progress" }, { href: "/reports", label: "Reports" }];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const token = useUserStore((state) => state.token);
  const name = useUserStore((state) => state.name);
  const clearUser = useUserStore((state) => state.clearUser);
  const [subscription, setSubscription] = useState<Subscription | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    if (!token) { setSubscription(undefined); return () => { active = false; }; }
    void fetchCurrentSubscription(token).then((current) => { if (active) setSubscription(current); });
    return () => { active = false; };
  }, [token, pathname]);

  const links = useMemo(() => {
    if (!token) return guestLinks;
    if (subscription === undefined) return loggedLinksBase;
    return subscription?.status === "active" ? [...loggedLinksBase, ...subscribedLinks] : [...loggedLinksBase, { href: "/pricing", label: "Pricing" }];
  }, [subscription, token]);
  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);
  const onSignOut = () => { clearUser(); router.push("/login"); };
  const firstName = (name || "Visitor").split(" ")[0];

  return <header className="sticky top-0 z-50 border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl">
    <div className="mx-auto flex min-h-[76px] max-w-[1320px] items-center gap-4 px-4 sm:px-6 lg:px-10">
      <Link href="/" aria-label="REVANTA AI home" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-900 bg-zinc-900 text-[11px] font-bold uppercase tracking-[0.08em] text-white">RA</span><p className="text-[0.92rem] font-semibold uppercase tracking-[0.18em] text-zinc-950 sm:text-[0.98rem]">REVANTA AI</p></Link>
      <nav className="hidden flex-1 justify-center md:flex"><div className="flex items-center gap-1 rounded-full border border-zinc-200 bg-white/85 p-1 shadow-[0_18px_45px_rgba(0,0,0,0.06)]">{links.map((item) => <Link key={item.href} href={item.href} className={`rounded-full px-3.5 py-1.5 text-[0.88rem] font-semibold transition ${isActive(item.href) ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"}`}>{item.label}</Link>)}</div></nav>
      <div className="ml-auto flex items-center gap-3">{token ? <><div className="hidden rounded-full border border-zinc-200 bg-white/75 px-4 py-1.5 text-[0.88rem] font-semibold text-zinc-950 sm:inline-flex">Hi, {firstName}</div><button type="button" onClick={onSignOut} className="inline-flex rounded-full border border-zinc-900 bg-zinc-900 px-4 py-1.5 text-[0.88rem] font-semibold text-white transition hover:bg-zinc-800">Sign Out</button></> : <Link href="/login" className="inline-flex rounded-full border border-zinc-900 bg-zinc-900 px-4 py-1.5 text-[0.88rem] font-semibold text-white transition hover:bg-zinc-800">Login</Link>}</div>
    </div>
    <div className="border-t border-zinc-200/80 md:hidden"><div className="mx-auto flex max-w-[1320px] gap-2 overflow-x-auto px-4 py-3 sm:px-6">{links.map((item) => <Link key={item.href} href={item.href} className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${isActive(item.href) ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-white/85 text-zinc-600"}`}>{item.label}</Link>)}</div></div>
  </header>;
}
