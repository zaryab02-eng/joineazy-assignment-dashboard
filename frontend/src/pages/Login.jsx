import { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { accounts, demoPassword } from "../utils/auth";
import { useApp } from "../context/useApp";

export default function Login() {
  const { login, error: warning } = useApp();
  const [signup, toggle] = useState(false);
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      if (!login(email, fields.password, signup ? fields : null))
        setError("Incorrect email or password.");
    } catch (err) {
      setError(err.message);
    }
  }
  return (
    <main className="min-h-svh grid place-items-center p-3 sm:p-8">
      <div className="grid w-full max-w-4xl md:grid-cols-[0.9fr_1.1fr] rounded-3xl overflow-hidden bg-white shadow-xl shadow-teal-950/10 border border-slate-200">
        <div className="flex md:flex-col items-center justify-between md:items-start bg-[#105d56] text-white px-5 py-3 md:p-10">
          <div className="flex items-center gap-2 font-bold tracking-tight text-xl">
            <img
              src={import.meta.env.BASE_URL + "favicon.svg"}
              width="36"
              alt=""
            />
            Joineazy
          </div>
          <img
            src={import.meta.env.BASE_URL + "study.svg"}
            className="w-24 md:w-full md:my-10"
            alt=""
          />
          <div className="hidden md:block">
            <p className="text-2xl font-bold tracking-tight">
              Assignment dashboard
            </p>
            <p className="text-teal-100 mt-2 leading-6">
              Share coursework, track deadlines and see who has submitted.
            </p>
          </div>
        </div>
        <form
          className="min-w-0 p-5 sm:p-10 md:p-12 self-center"
          key={String(signup)}
          onSubmit={submit}
        >
          <h1>{signup ? "Register" : "Welcome back"}</h1>
          <p className="text-slate-600 text-sm mt-2 mb-6">
            Use fictional details only. Data stays in this browser.
          </p>
          {warning && <p role="alert">{warning}</p>}
          {signup && (
            <>
              <label className="grid mb-4 text-sm gap-2">
                Full name
                <input name="name" required />
              </label>
              <label className="grid mb-4 text-sm gap-2">
                Role
                <select name="role">
                  <option value="student">Student</option>
                  <option value="admin">Professor</option>
                </select>
              </label>
            </>
          )}
          <label className="grid text-sm gap-2">
            Email address
            <input
              type="email"
              required
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.test"
            />
          </label>
          <label htmlFor="password" className="block mt-5 text-sm">
            Password
          </label>
          <div className="relative mt-2">
            <input
              id="password"
              name="password"
              className="w-full pr-12 text-sm"
              type={visible ? "text" : "password"}
              required
              autoComplete={signup ? "new-password" : "current-password"}
              placeholder={
                signup ? "At least eight characters" : "Enter password"
              }
              onChange={() => setError("")}
            />
            <button
              className="icon absolute right-1 top-1/2 -translate-y-1/2"
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? "Hide password" : "Show password"}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-red-700 text-sm mt-3">
              {error}
            </p>
          )}
          <button className="btn primary w-full mt-6 min-h-11">
            <LogIn size={17} />
            {signup ? "Create account" : "Sign in"}
          </button>
          <button
            type="button"
            className="link my-4"
            onClick={() => {
              toggle(!signup);
              setEmail("");
              setError("");
              setVisible(false);
            }}
          >
            {signup ? "Back to sign in" : "Register a new account"}
          </button>
          {!signup && (
            <div className="rounded-xl bg-mist p-4 text-sm">
              <label className="grid gap-2">
                Demo accounts
                <select
                  value={accounts.some((a) => a.email === email) ? email : ""}
                  onChange={(e) => setEmail(e.target.value)}
                >
                  <option value="">Choose an account</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.email}>
                      {a.name} · {a.email}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-2">
                Demo password <strong>{demoPassword}</strong>
              </p>
            </div>
          )}
        </form>
      </div>
    </main>
  );
}
