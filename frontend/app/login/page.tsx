"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { API } from "../../features/progress/store";

const field = "block w-full rounded border bg-transparent px-3 py-1";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  useEffect(() => setLoggedIn(!!localStorage.getItem("cs-token")), []);

  async function submit(action: "login" | "register") {
    setMessage("");
    try {
      const res = await fetch(`${API}/api/v1/auth/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(typeof data.detail === "string" ? data.detail
          : "Enter a valid email and a password of 8 or more characters.");
        return;
      }
      localStorage.setItem("cs-token", data.token);
      setPassword("");
      setLoggedIn(true);
    } catch {
      setMessage("Cannot reach the API. Is it running?");
    }
  }

  return (
    <main className="mx-auto max-w-sm space-y-4 p-6">
      <Link href="/" className="underline">All lessons</Link>
      <h1 className="text-3xl font-bold">Account</h1>
      {loggedIn ? (
        <>
          <p>You are logged in.</p>
          <button className="rounded border px-3 py-1"
            onClick={() => { localStorage.removeItem("cs-token"); setLoggedIn(false); }}>Log out</button>
        </>
      ) : (
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); submit("login"); }}>
          <label className="block">Email
            <input type="email" required className={field} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block">Password
            <input type="password" required minLength={8} className={field} value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </label>
          <button className="mr-2 rounded border px-3 py-1">Log in</button>
          <button type="button" className="rounded border px-3 py-1" onClick={() => submit("register")}>Register</button>
        </form>
      )}
      {message && <p role="alert">{message}</p>}
    </main>
  );
}