# 🏛️ Architecture Finale - Fabio Vision Pro

## 1. Vue d'Ensemble
La plateforme est conçue comme un système multi-tenant (multi-agences) permettant la gestion intégrée du transport routier et de services de divertissement (IPTV).

## 2. Structure Backend (Express.js)
L'API est organisée en modules indépendants situés dans `/server/modules` :
- `admin/` : Gestion globale, journaux d'audit et droits RBAC.
- `transport/` : Traitement des trajets, réservations atomiques et gestion des places.
- `iptv/` : Diffusion de contenus média et gestion des niveaux d'accès.

**Point d'entrée :** `server.ts`
**Configuration :** `/server/config/firebase.ts` (Utilise `firebase-admin`).

## 3. Structure Firestore (Multi-Agences)
Toutes les entités critiques (trips, tickets, devices) sont liées à un `agencyId`.
- **Isolation :** Les agences ne peuvent voir que leurs propres données.
- **Transactions :** Les réservations de sièges utilisent `runTransaction` pour éviter les doublons.

### Collections Principales :
- `users` : Profils et rôles.
- `agencies` : Entités agences.
- `trips` : Planning des voyages.
- `tickets` : Billets vendus.
- `checkins` : Logs de scan.
- `content` : Ressources IPTV.
- `audit_logs` : Trace de toutes les actions sensibles.

## 4. Rôles Utilisateurs (RBAC)
- `super_admin` : Accès total à toutes les agences et logs.
- `agency_admin` : Gestionnaire d'une agence spécifique (trips, staff, logs agence).
- `operator` : Vente de tickets et gestion opérationnelle.
- `driver` : Accès aux listes de passagers d'un trajet.
- `scanner` : Droits de validation de billets uniquement.
- `client` : Consultation et achat de billets personnels, accès IPTV.

## 5. Sécurité & Droits
- **Firestore Rules :** Règles strictes vérifiant le `agencyId` et le rôle.
- **Backend :** Validation des états (ex: impossible d'annuler un ticket déjà utilisé).
- **IPTV :** Séparation des accès `free` et `premium` basée sur le statut de l'utilisateur.

## 6. Base de Données Unique
- **Database ID :** Identifiée dans `firebase-applet-config.json`.
- **Instance :** Firestore Enterprise (europe-west3).
