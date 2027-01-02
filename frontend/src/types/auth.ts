export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: "learner" | "mentor" | "content_editor" | "admin";
};

/** A backend-verified user must be passed to the shared authenticated shell. */
export type AuthenticatedSession = {
  user: AuthenticatedUser;
  expiresAt: string;
};
