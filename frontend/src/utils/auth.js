import { users } from "../data/seedData.js";

// Public demo credentials only. Replace this module with the institution's login API.
export const demoPassword = "Class123";
export const accounts = users.map((user) => {
  const name = user.name.replace("Prof. ", "").toLowerCase();
  const type = user.role === "admin" ? "teacher" : "student";
  return { ...user, email: name + "." + type + "@demo.test" };
});

export function authenticate(email, password, directory = accounts) {
  return (
    directory.find(
      (a) =>
        a.email === email.trim().toLowerCase() &&
        (a.password ?? demoPassword) === password,
    ) ?? null
  );
}

export function register(directory, fields) {
  const { role, password } = fields;
  const email = fields.email.trim().toLowerCase(),
    name = fields.name.trim();
  if (!name || !["admin", "student"].includes(role))
    throw Error("Enter your name and choose a role.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw Error("Enter a valid email address.");
  if (password.trim().length < 8)
    throw Error("Use at least eight password characters.");
  if (directory.some((a) => a.email === email))
    throw Error("Email already registered. Sign in instead.");
  return { id: crypto.randomUUID(), name, email, password, role };
}
const key = "joineazy.session";
const encode = (value) =>
  btoa(JSON.stringify(value))
    .replaceAll("=", "")
    .replaceAll("+", "-")
    .replaceAll("/", "_");
function token(user) {
  return [
    encode({ typ: "JWT", alg: "none" }),
    encode({ sub: user.id, role: user.role }),
    "",
  ].join(".");
}
export function rememberAccount(user) {
  try {
    sessionStorage.removeItem(key);
    if (user) localStorage.setItem(key, token(user));
    else localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
export function currentAccount(directory) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) return directory.find((u) => token(u) === saved) ?? null;
    const old = accounts.find((u) => u.id === sessionStorage.getItem(key));
    if (old) rememberAccount(old);
    return old ?? null;
  } catch {
    return null;
  }
}
