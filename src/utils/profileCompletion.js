// Shared definitions of "what counts as done" for each onboarding step —
// used by both the Profile.jsx form (to decide where its save-success
// modal sends the user next) and useIncompleteProfile (to decide whether
// Home should nag the user into going there in the first place). Keeping
// one definition avoids the two checks silently drifting apart.

// Fase 1 — datos básicos de registro.
export const hasCompletedBasicProfile = (user) =>
  !!user?.phone_number?.trim() && !!user?.gender?.trim();

// Fase 2 — Filtro Preliminar (país, código postal, año de nacimiento,
// educación, ocupación, hijos). Mismos campos que el backend usa para
// pagar payFiltroPreliminarCompletionReward una sola vez.
export const hasCompletedFiltroPreliminar = (user) =>
  Boolean(
    user?.country && user?.postalCode && user?.birthYear &&
    user?.educationCode && user?.occupation &&
    user?.hasChildren !== null && user?.hasChildren !== undefined
  );
