"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { editionLabel, homeFor, type Edition } from "@/lib/edition";

export function AuthModal({
  mode,
  editionHint,
  onClose,
}: {
  mode: "login" | "register";
  editionHint: Edition;
  onClose: () => void;
}) {
  const router = useRouter();
  const [tab, setTab] = useState(mode);
  const [edition, setEdition] = useState<Edition>(editionHint);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const res = await fetch(tab === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username, password, edition }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? "失败了");
      return;
    }
    onClose();
    router.push(homeFor(edition));
    router.refresh();
  }

  return (
    <>
      <button className="auth-shade" type="button" aria-label="关闭" onClick={onClose} />
      <div className="auth-card" role="dialog" aria-modal="true">
        <div className="auth-tabs">
          <button type="button" className={tab === "login" ? "on" : ""} onClick={() => setTab("login")}>登录</button>
          <button type="button" className={tab === "register" ? "on" : ""} onClick={() => setTab("register")}>注册</button>
        </div>
        <div className="edition-pick">
          {(["personal", "enterprise"] as const).map((item) => (
            <button
              key={item}
              type="button"
              className={edition === item ? "edition-option on" : "edition-option"}
              onClick={() => setEdition(item)}
            >
              <strong>{editionLabel(item)}</strong>
              <span>{item === "personal" ? "只记自己的抽卡和花费" : "给团队用，不进个人进度"}</span>
            </button>
          ))}
        </div>
        <form onSubmit={submit}>
          <label className="field">
            用户名
            <input value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={20} />
          </label>
          <label className="field">
            密码
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          </label>
          {error ? <p className="error">{error}</p> : null}
          <button className="primary" type="submit">{tab === "login" ? "登录" : "注册"}{editionLabel(edition)}</button>
        </form>
      </div>
    </>
  );
}
