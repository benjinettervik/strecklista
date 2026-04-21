const NAME_COOKIE = "strecklista_name";

export function readName(): string {
  const m = document.cookie.match(/(?:^|;\s*)strecklista_name=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}

export function writeName(name: string) {
  const maxAge = 60 * 60 * 24 * 365; // 1 year
  document.cookie = `${NAME_COOKIE}=${encodeURIComponent(
    name
  )}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function clearName() {
  document.cookie = `${NAME_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}
