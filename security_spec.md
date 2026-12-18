# Security Specification — The Blue Flute Firestore

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: Every user profile (`/users/{userId}`), order (`/users/{userId}/orders/{orderId}`), and corporate inquiry (`/users/{userId}/inquiries/{inquiryId}`) belongs exclusively to `{userId}`. Only an authenticated, email-verified user whose `request.auth.uid == userId` may read or write within that path.
2. **Master Gate**: Every subcollection document (`orders`, `inquiries`) verifies that the parent `/users/{userId}` document exists and belongs to `request.auth.uid`, and that incoming `userId == request.auth.uid`.
3. **Strict Schema & Bounds**: All strings enforce `.size()` upper/lower limits, all IDs match `^[a-zA-Z0-9_\-]+$`, arrays (`items`, `shortlistedProducts`) enforce bounded counts and element type checks, and no extra/shadow fields are allowed (`keys().hasOnly(...)`).
4. **Temporal & Lifecycle Integrity**: `createdAt`, `updatedAt`, and `submittedAt` must equal `request.time`. Orders cannot skip directly to `Delivered` on creation (`status == 'Preparing Shipment'`) and are locked once `status == 'Delivered'`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read of `/users/uidA` -> **DENIED**
2. Signed-in user `uidB` attempting `get` on `/users/uidA` (PII leak) -> **DENIED**
3. Unverified email user (`email_verified == false`) attempting profile creation -> **DENIED**
4. User `uidA` creating `/users/uidA` with `uid: "uidB"` (Identity spoofing) -> **DENIED**
5. User `uidA` creating `/users/uidA` with shadow key `isAdmin: true` -> **DENIED**
6. User `uidA` forging client timestamp (`createdAt: "2020-01-01"`) -> **DENIED**
7. User `uidA` updating `uid` or `createdAt` on `/users/uidA` -> **DENIED**
8. Oversized ID injection (`> 128` chars or special characters) -> **DENIED**
9. Creating an order under `/users/uidA/orders/ord1` with `items: []` or `> 30` items -> **DENIED**
10. Creating an order with `status: "Delivered"` (State shortcutting) -> **DENIED**
11. Unscoped `list` query across `/users` collection -> **DENIED**
12. Deleting an order or inquiry record by client -> **DENIED**
