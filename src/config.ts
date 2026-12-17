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
/**
 * La connexion se fait par identifiant, sans adresse de messagerie. Le service de connexion
 * exigeant un format d'adresse, l'identifiant est complété par ce domaine technique ; aucun
 * courriel n'y est envoyé.
 */
export const ID_DOMAIN = 'wjxyegigqvyvwspkzjoe.supabase.co'
export const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{2,29}$/
export const idToMail = (id: string) => `${id.trim().toLowerCase()}@${ID_DOMAIN}`
export const mailToId = (mail: string) => (mail.endsWith('@' + ID_DOMAIN) ? mail.slice(0, -ID_DOMAIN.length - 1) : mail)
