export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
};

const USERS_KEY = "pharmatrack_users";
const SESSION_KEY = "pharmatrack_session";

type Session = {
  userId: string;
  createdAt: string;
};

function getWindow(): Window | null {
  if (typeof window === "undefined") return null;
  return window;
}

function readUsers(): User[] {
  const win = getWindow();
  if (!win) return [];

  const raw = win.localStorage.getItem(USERS_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as User[];
  } catch {
    return [];
  }
}

function writeUsers(users: User[]): void {
  const win = getWindow();
  if (!win) return;
  win.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function readSession(): Session | null {
  const win = getWindow();
  if (!win) return null;

  const raw = win.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as Session;
  } catch {
    return null;
  }
}

function writeSession(session: Session): void {
  const win = getWindow();
  if (!win) return;
  win.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function createUserId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `user_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function registerUser(
  name: string,
  email: string,
  password: string,
): User {
  const win = getWindow();
  if (!win) {
    throw new Error("Registration is only available in the browser.");
  }

  const trimmedEmail = email.trim().toLowerCase();
  const trimmedName = name.trim();

  if (!trimmedName || !trimmedEmail || !password) {
    throw new Error("All fields are required.");
  }

  const users = readUsers();
  const existing = users.find(
    (user) => user.email.toLowerCase() === trimmedEmail,
  );

  if (existing) {
    throw new Error("An account with this email already exists.");
  }

  const now = new Date().toISOString();
  const user: User = {
    id: createUserId(),
    name: trimmedName,
    email: trimmedEmail,
    password,
    createdAt: now,
  };

  const updatedUsers = [...users, user];
  writeUsers(updatedUsers);

  writeSession({ userId: user.id, createdAt: now });

  return user;
}

export function loginUser(email: string, password: string): User {
  const win = getWindow();
  if (!win) {
    throw new Error("Login is only available in the browser.");
  }

  const trimmedEmail = email.trim().toLowerCase();
  const users = readUsers();

  const user = users.find(
    (candidate) => candidate.email.toLowerCase() === trimmedEmail,
  );

  if (!user || user.password !== password) {
    throw new Error("Invalid email or password.");
  }

  const now = new Date().toISOString();
  writeSession({ userId: user.id, createdAt: now });

  return user;
}

export function logoutUser(): void {
  const win = getWindow();
  if (!win) return;

  win.localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser(): User | null {
  const session = readSession();
  if (!session) return null;

  const users = readUsers();
  return users.find((user) => user.id === session.userId) ?? null;
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}


