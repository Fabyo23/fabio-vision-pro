# 📝 Phase 1 Logic Diagram & Report

## 1. Flows Logiques d'Authentification & Rôles
- **Visiteur/Client** : 
  - `POST /api/auth/register` -> Crée compte Firebase + Doc `users` (rôle 'client').
- **Admin/Staff Creation** :
  - `POST /api/auth/create-staff` -> Crée compte via Admin SDK + `users` (rôle spécifique, `agencyId`).
- **Middleware `verifyToken`** : Intercepte chaque requête, valide le JWT, injecte `req.user` avec le rôle et l'agence.

## 2. Système Multi-Tenant (Isolation Agence)
- **`requireAgencyMatch`** : Garantit que les `agency_admin` ne voient que leurs données.
- **Hierarchie** : 
  - `super_admin` -> Tout voir.
  - `agency_admin` -> Voir son agence.
  - `client` -> Pas d'accès direct aux listes agences.

## 3. Endpoints API Phase 1
| Endpoint | Méthode | Rôle Requis | Description |
|---|---|---|---|
| `/api/auth/register` | POST | Public | Auto-inscription client |
| `/api/auth/create-staff`| POST | Admin | Création de comptes staff |
| `/api/agencies` | POST | Super Admin | Création d'une agence |
| `/api/transport/buses` | POST | Agency Admin | Enregistrement d'un bus |
| `/api/transport/trips` | POST | Agency Admin | Création d'un trajet |

## 4. Diagramme de Relations (Conceptuel)
```text
[User] --(1:1)--> [Agency]
[Agency] --(1:N)--> [Trips]
[Agency] --(1:N)--> [Buses]
[Trips] --(N:1)--> [Buses]
```

## 5. Rapport de Sécurité Phase 1
- **Transactions** : Utilisées pour l'affectation des sièges (atomicité).
- **Audit Logs** : Chaque création de staff ou d'agence est enregistrée.
- **RBAC** : Implémenté côté backend (Express) et doublé côté Firestore (Rules).
