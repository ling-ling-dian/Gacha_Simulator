"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthModal } from "@/components/AuthModal";
import type { Edition } from "@/lib/edition";

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);
  const [edition, setEdition] = useState<Edition>("personal");
  const [auth, setAuth] = useState<null | { mode: "login" | "register"; edition: Edition }>(null);

  function loadMe() {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setEdition(data?.edition === "enterprise" ? "enterprise" : "personal");
        setUsername(data?.user?.username ?? null);
      })
      .catch(() => {
        setEdition("personal");
        setUsername(null);
      });
  }

  useEffect(() => {
    loadMe();
  }, [pathname]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const asked = params.get("auth");
    if (asked !== "login" && asked !== "register") return;
    setAuth({
      mode: asked,
      edition: params.get("edition") === "enterprise" ? "enterprise" : "personal",
    });
    params.delete("auth");
    params.delete("edition");
    const next = params.toString();
    router.replace(next ? `${pathname}?${next}` : pathname);
  }, [pathname, router]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUsername(null);
    setEdition("personal");
    router.push("/");
    router.refresh();
  }

  return (
    <>
        <header className={pathname === "/" ? "nav nav-overlay" : "nav nav-light"}>
        <div className="nav-left">
          {pathname !== "/" ? <Link href="/" className="nav-home">返回首页</Link> : null}
          <Link href="/" className="brand">
            抽卡账本
            <span className="edition-tag">{edition === "enterprise" && username ? "企业版" : "个人版"}</span>
          </Link>
        </div>
        <nav className="nav-links">
          {username ? (
            <>
              <span className="nav-user">{username}</span>
              <button className="nav-logout" onClick={logout}>退出</button>
            </>
          ) : (
            <>
              <button className="nav-login" onClick={() => setAuth({ mode: "login", edition: "personal" })}>登录</button>
              <button className="nav-register" onClick={() => setAuth({ mode: "register", edition: "personal" })}>注册</button>
            </>
          )}
        </nav>
      </header>
      {auth ? (
        <AuthModal
          mode={auth.mode}
          editionHint={auth.edition}
          onClose={() => {
            setAuth(null);
            loadMe();
          }}
        />
      ) : null}
    </>
  );
}
