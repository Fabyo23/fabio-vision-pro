# 📉 Index Firestore Recommandés

Pour supporter les requêtes multi-agences et les filtres de recherche, les index composites suivants sont nécessaires :

## 1. Collection `trips`
- `agencyId` (Ascending) + `departureTime` (Descending)
- `departureCity` (Ascending) + `arrivalCity` (Ascending) + `departureTime` (Ascending)

## 2. Collection `tickets`
- `agencyId` (Ascending) + `createdAt` (Descending)
- `userId` (Ascending) + `createdAt` (Descending)
- `tripId` (Ascending) + `status` (Ascending)

## 3. Collection `audit_logs`
- `agencyId` (Ascending) + `timestamp` (Descending)
- `userId` (Ascending) + `timestamp` (Descending)

## 4. Collection `checkins`
- `ticketId` (Ascending) + `scanTime` (Descending)
- `agencyId` (Ascending) + `scanTime` (Descending)

## 5. Collection `content`
- `type` (Ascending) + `isPremium` (Ascending)
- `agencyId` (Ascending) + `type` (Ascending)
