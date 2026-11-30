/* Réglages de Comptoir. La clé ci-dessous est la clé « publique » (publishable) : elle peut être dans le site.
   Ne mets JAMAIS ici la clé secrète (secret / service_role) ni le mot de passe de la base. */
window.COMPTOIR_CONFIG = {
  supabaseUrl: 'https://jkwveimfpzwcktxskmnx.supabase.co',
  supabaseKey: 'sb_publishable_XSvMvoJBt5VevhQQNuT5DA_-VjcfpFc',
  shopName: 'Comptoir',
  shopDesc: 'Vos commandes en ligne, sous contrôle.',
  whatsapp: '78 659 22 14',
  wave: '',
  // Boutiques fermées pour l'instant : leur lien affiche « fermée pour le moment ».
  pausedStores: ['kado']
};
