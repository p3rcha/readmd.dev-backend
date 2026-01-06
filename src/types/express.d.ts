declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string | null;
        isAdmin: boolean;
        createdAt: Date;
        updatedAt: Date;
      };
    }
  }
}

export {};

