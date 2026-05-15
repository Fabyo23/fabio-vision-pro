# Security Specification: Fabio Vision Pro

## Data Invariants
1. A profile cannot exist without a valid UID matching the requester.
2. Only super admins can manage agencies.
3. Agency admins can only manage data (trips, tickets) within their own agency.
4. Clients can create tickets for any trip but can only read/manage their own tickets.
5. All timestamps must be server-generated.

## The Dirty Dozen Payloads
1. **Identity Spoofing**: Attempt to create a profile with a different UID.
2. **Privilege Escalation**: Attempt to update own role to 'super_admin'.
3. **Cross-Agency Access**: Agency admin of A trying to read tickets of Agency B.
4. **Orphaned Write**: Creating a trip for a non-existent agency.
5. **Timestamp Fraud**: Providing a custom 'createdAt' timestamp in the past.
6. **Shadow Fields**: Adding an 'isAdmin: true' field to a document where it doesn't belong.
7. **Resource Poisoning**: Using a 1MB string as a document ID.
8. **Negative Seats**: Booking -5 seats. (Validation should block this).
9. **Duplicate Booking**: Booking a seat that is already in 'occupiedSeats'. (Handled by server logic, but rules should guard dependencies).
10. **Agency Hijacking**: Changing the 'agencyId' of an existing agency.
11. **PII Leakage**: Authenticated user trying to read all profiles (including emails) without being admin.
12. **Status Shortcutting**: Moving a trip directly from 'scheduled' to 'completed' without proper intervening states (if applicable).

## Test Runner
See `firestore.rules.test.ts` for implementation.
