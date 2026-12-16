/**
 * Raccordement à la base partagée (Supabase). Ces deux valeurs sont publiques par
 * conception : l'accès aux données est protégé par la connexion et par les règles
 * de sécurité de la base, pas par le secret de la clé.
 * Laissées vides, l'outil fonctionne sur le seul appareil, sans connexion.
 */
export const SUPABASE_URL = ''
export const SUPABASE_KEY = ''
