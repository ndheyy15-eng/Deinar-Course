import { readFile } from "node:fs/promises";

const env = {};
const envFiles = [".env", ".env.local", ".env.production", ".env.production.local"];

function parseEnvFile(contents) {
  const values = {};
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "");
    }
    values[match[1]] = value;
  }
  return values;
}

// Read from lowest to highest Vite file priority, then let the process environment win.
for (const file of envFiles) {
  try {
    Object.assign(env, parseEnvFile(await readFile(file, "utf8")));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
Object.assign(env, process.env);

function fail(message) {
  console.error(`\nSupabase build configuration error: ${message}\n`);
  process.exit(1);
}

const supabaseUrl = env.VITE_SUPABASE_URL?.trim();
const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();
const expectedRef = env.EXPECTED_SUPABASE_PROJECT_REF?.trim();

if (!supabaseUrl || !anonKey || !expectedRef) {
  fail("Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and EXPECTED_SUPABASE_PROJECT_REF in the build environment or .env.production.");
}

let parsedUrl;
try {
  parsedUrl = new URL(supabaseUrl);
} catch {
  fail("VITE_SUPABASE_URL must be a valid absolute URL.");
}

if (parsedUrl.protocol !== "https:" || parsedUrl.username || parsedUrl.password) {
  fail("VITE_SUPABASE_URL must use HTTPS and must not contain credentials.");
}

const supabaseHostMatch = parsedUrl.hostname.match(/^([a-z0-9-]+)\.supabase\.(?:co|in)$/i);
if (!supabaseHostMatch) {
  fail("VITE_SUPABASE_URL must use the standard <project-ref>.supabase.co or <project-ref>.supabase.in host.");
}
const urlRef = supabaseHostMatch[1].toLowerCase();
if (!/^[a-z0-9-]+$/i.test(expectedRef) || expectedRef.toLowerCase() !== urlRef) {
  fail(`The URL project ref (${urlRef}) does not match EXPECTED_SUPABASE_PROJECT_REF.`);
}

if (anonKey.startsWith("sb_secret_") || /service[_-]?role/i.test(anonKey)) {
  fail("VITE_SUPABASE_ANON_KEY must be a public anon/publishable key, never a secret or service_role key.");
}

if (anonKey.startsWith("sb_publishable_")) {
  // New publishable keys are opaque; project identity is checked against EXPECTED_SUPABASE_PROJECT_REF above.
} else {
  const parts = anonKey.split(".");
  if (parts.length !== 3) {
    fail("VITE_SUPABASE_ANON_KEY must be a Supabase anon JWT or an sb_publishable_ key.");
  }

  let claims;
  try {
    claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    fail("VITE_SUPABASE_ANON_KEY is not a valid JWT.");
  }
  if (claims.role !== "anon") {
    fail("The JWT key must have role=anon; do not use a service_role key in the browser.");
  }
  if (!claims.ref) {
    fail("The anon JWT has no project ref claim, so its project cannot be verified. Use the anon key from the configured Supabase project.");
  }
  if (String(claims.ref).toLowerCase() !== urlRef) {
    fail(`The Supabase URL ref (${urlRef}) does not match the project ref in the anon key (${claims.ref}).`);
  }
}

console.log(`Supabase build configuration OK (project ${urlRef}).`);
