# ✅ Rapport de Validation Technique - Phase 1

Ce rapport valide la robustesse de l'infrastructure backend avant le passage à la Phase 2 (UI/UX).

## 1. Performance & RBAC
- **Observation** : Le middleware `verifyToken` effectue un `db.get()` sur chaque requête authentifiée.
- **Impact** : Coût O(1) par requête, latence additionnelle de ~50-100ms.
- **Recommandation** : Pour la production, nous pourrions utiliser des **Custom Claims Firebase Auth** pour stocker `role` et `agencyId` directement dans le JWT. Cela supprimerait la lecture DB systématique. 
- **État actuel** : Conservé en DB pour garantir une révocation immédiate des droits (les Claims nécessitent un rafraîchissement de token de 60min).

## 2. Audit Multi-Tenancy (Zéro-Fuite)
- **Trajets (`trips`)** : Filtrage strict par `agencyId` implémenté.
- **Billetterie (`tickets`)** : Les règles Firestore interdisent la lecture d'un ticket n'appartenant pas à l'agence de l'utilisateur (sauf super_admin).
- **Logs d'Audit** : Filtrage par `agencyId` forcé dans le contrôleur admin.
- **Utilisateurs** : Un `agency_admin` ne peut lister que les utilisateurs de sa propre agence.

## 3. Robustesse des Transactions (Réservations)
- **Atomicité** : L'utilisation de `db.runTransaction` garantit que le `seatNumber` est vérifié PUIS verrouillé dans une opération indivisible.
- **Gestion de la concurrence** : Firestore gère automatiquement les conflits de lecture/écriture en cas de réservations simultanées (Optimistic Concurrency Control). Si deux personnes tentent de réserver le même siège au même instant, la deuxième transaction échouera au commit.
- **Idempotence** : Recommandation d'ajouter une `idempotencyKey` côté client pour éviter les double-soumissions en cas de problème réseau (implémentation prévue en Phase 2).

## 4. Audit Logs & Traçabilité
- **Transactions** : Les logs critiques (création ticket/staff) sont inclus dans la transaction Firestore pour garantir que le log n'existe que si l'action réussit.
- **Exhaustivité** : Chaque action modifiant l'état (`POST/PUT/DELETE`) est tracée avec `userId`, `agencyId`, `timestamp` et `metadata`.

## 5. Sécurité Firestore
- **Deny by Default** : La règle `match /{document=**} { allow read, write: if false; }` est active en haut du fichier `firestore.rules`.
- **Validation** : Toutes les écritures sont soumises à `isValid[Entity]` qui vérifie les types et les tailles maximales (protection anti-Denial-of-Wallet).

## 6. Conclusion Technique
**La Phase 1 est certifiée stable.** L'isolation multi-agences est hermétique et la persistance des données est garantie par Firestore Enterprise. 

**🚀 Prochaine Étape : Passage à la Phase 2 (Construction des interfaces modulaires).**
