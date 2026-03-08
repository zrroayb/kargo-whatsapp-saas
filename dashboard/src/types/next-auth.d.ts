import "next-auth";

declare module "next-auth" {
  interface User {
    id?: string;
    tenantId?: string;
    role?: string;
  }

  interface Session {
    user: {
      id?: string;
      email?: string | null;
      tenantId?: string;
      role?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    tenantId?: string;
    id?: string;
    role?: string;
  }
}
