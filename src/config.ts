/**
 * Raccordement à la base partagée (Supabase). Ces deux valeurs sont publiques par
 * conception : l'accès aux données est protégé par la connexion et par les règles
 * de sécurité de la base, pas par le secret de la clé.
 * Laissées vides, l'outil fonctionne sur le seul appareil, sans connexion.
 */
export const SUPABASE_URL = 'https://wjxyegigqvyvwspkzjoe.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_eEXZKyyFIk6jbQ6A8gWL0g_y04DJgmt'
/** Clé publique de signature des notifications système. La clé privée ne quitte pas la base. */
export const PUSH_PUBLIC_KEY = 'BNJwRso621Ue5YLv2pNxk_4-L727qNsvSh0AWcLE81eX_DoXMCuT1tGxBz6RsMOzji6bkh4P86T6rSfk0zaltgI'
