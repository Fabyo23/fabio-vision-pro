# 🏗️ Schéma de la Base de Données - Fabio Vision Pro

## 1. Collections Firestore

### `users` (Utilisateurs)
- `uid`: string (Primary Key)
- `email`: string
- `displayName`: string
- `role`: enum ('client', 'admin', 'operator', 'driver')
- `emailVerified`: boolean
- `createdAt`: timestamp
- `updatedAt`: timestamp

### `trips` (Trajets)
- `id`: string
- `departureCity`: string
- `arrivalCity`: string
- `departureTime`: string (ISO)
- `price`: number
- `totalSeats`: number
- `availableSeats`: number
- `occupiedSeats`: array<string> (Sièges réservés)
- `status`: enum ('scheduled', 'boarding', 'in_progress', 'completed', 'cancelled')
- `busId`: string (Reference)

### `tickets` (Réservations/Billets)
- `id`: string
- `userId`: string (Reference users)
- `tripId`: string (Reference trips)
- `seatNumber`: string
- `passengerName`: string
- `status`: enum ('pending', 'confirmed', 'boarded', 'cancelled')
- `ticketCode`: string (Unique, ex: FV-XXXX-XP)
- `qrCodeData`: string
- `createdAt`: timestamp

### `content` (IPTV / VOD)
- `id`: string
- `type`: enum ('channel', 'movie', 'series')
- `title`: string
- `description`: string
- `url`: string (Stream link)
- `category`: string
- `isPremium`: boolean
- `metadata`: object

## 2. Relations
- Un **User** peut avoir plusieurs **Tickets**.
- Un **Trip** contient plusieurs **Tickets**.
- Un **Ticket** est lié à un unique **User** et un unique **Trip**.

## 3. Plan de Migration
1. **Initialisation Firebase** : Validation des termes par l'utilisateur.
2. **Configuration Backend** : Mise en place de `firebase-admin` pour les opérations critiques.
3. **Scaffolding** : Génération de `firebase-blueprint.json` et des règles `firestore.rules`.
4. **Refactoring API** : Migration des endpoints Express de la mémoire vive vers Firestore.
5. **Validation Frontend** : Mise à jour des services `firebase.ts` pour pointer sur la nouvelle structure.
