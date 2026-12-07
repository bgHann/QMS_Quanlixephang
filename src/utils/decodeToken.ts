interface TokenPayload {
  Username?: string;
  UnitId?: string;
  RoleId?: string;
  RoleName?: string;
}

function decodeToken(token: string): TokenPayload | null {
  if (!token) {
    return null;
  }

  try {
    const result = token.split(".");
    const payload = result[1];

    if (!payload || result.length !== 3) {
      return null;
    }

    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");

    const paddedBase64 = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );

    const decoded = atob(paddedBase64);
    const user = JSON.parse(decoded);

    return user;
  } catch {
    return null;
  }
}

export { decodeToken };
