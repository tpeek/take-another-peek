// The two inline loading guards run before first paint. Allow gallery frames on this origin.
export const headers = {
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self' 'sha256-Jpyv68dbrUlvDZ/esnDh6ZpD2NGnT/CepEP6XzQFMxY=' 'sha256-K4CCXiBToT+gEzlElYTWOlOhrxe7goiRNYElvZ7gbAk='; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
