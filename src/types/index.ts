export interface User {
  id: string;
  username: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Link {
  id: string;
  userId: string | null;
  originalUrl: string;
  shortCode: string;
  clicks: number;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateLinkInput = {
  originalUrl: string;
  shortCode?: string;
};

export type UpdateLinkInput = {
  originalUrl: string;
};
