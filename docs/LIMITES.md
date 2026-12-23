# Limites connues
- Non testé sur les vrais services Google : suivez docs/TESTS.md.
- Les relances WhatsApp ne partent pas seules : le gestionnaire clique sur le lien pré-rempli. L'automatisation exige l'API WhatsApp Business.
- L'e-mail à l'emprunteur n'est envoyé que s'il a donné son adresse (J-3, jour J, J+3, J+7). Gmail gratuit limite le nombre d'envois quotidiens.
- Accès gestionnaire par une seule clé, sans double authentification. Pour la changer : Propriétés du script > CLE_GESTIONNAIRE.
- Code d'invitation commun à tous : changez-le dans CONFIG s'il circule.
- Anti-abus limité (code d'invitation, champ piège, une demande en attente par numéro, 50 au total).
- Données chez Google : vérifier les formalités CNDP (déclaration et transfert hors du Maroc) avant usage.
