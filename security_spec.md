# Security Specification & Payload-First TDD (`Waste Recycling Marketplace`)

## 1. Data Invariants

1. **Authenticated & Verified Writes**: All writes to `/listings`, `/inquiries`, and `/users` require `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Owner-Scoped Listing Control**: A listing's `ownerId` must equal `request.auth.uid` on creation and remain immutable on update. Only the listing owner can archive, update, or delete their listing.
3. **Referential Integrity on Inquiries**: An inquiry in `/inquiries/{inquiryId}` cannot exist without a valid, active parent listing in `/listings/{listingId}`, and `sellerId` must match the parent listing's `ownerId`.
4. **No Shadow Fields or Oversized Strings**: Every document enforces exact required and allowed key lists (`hasAll` + `hasOnly`), string length bounds, and regex format validation on IDs and enums.
5. **PII Isolation**: User emails and private profile metadata in `/users/{userId}` are strictly readable and writable only by the owner (`request.auth.uid == userId`). Public `/listings` contain no email addresses, phone numbers, or private home addresses.
6. **Temporal Integrity & Terminal State Locking**: `createdAt` and `updatedAt` must equal `request.time`; `createdAt` is immutable on update. Archived listings and acknowledged inquiries are locked from further state regression.

---

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Target | Attack Vector | Expected Result |
|---|--------|---------------|-----------------|
| 1 | `/listings/bad-owner` | **Identity Spoofing**: Signed-in user A creates listing with `ownerId: "user_B"`. | `PERMISSION_DENIED` |
| 2 | `/listings/shadow-1` | **Shadow Field Injection**: Create listing with extra field `isVerified: true`. | `PERMISSION_DENIED` |
| 3 | `/listings/unverified-1` | **Email Spoofing**: User with `email_verified: false` attempts to create listing. | `PERMISSION_DENIED` |
| 4 | `/listings/{1500_chars}` | **ID Poisoning**: Document ID longer than 128 chars or containing invalid symbols. | `PERMISSION_DENIED` |
| 5 | `/listings/l1` | **Oversized String / Denial of Wallet**: `description` > 500 chars or `title` > 120 chars. | `PERMISSION_DENIED` |
| 6 | `/listings/l1` | **Client Timestamp Forgery**: `createdAt` set to a forged past/future timestamp instead of `request.time`. | `PERMISSION_DENIED` |
| 7 | `/listings/l1` (update) | **Immutable Field Mutation**: Owner tries to change `ownerId` or `createdAt` on update. | `PERMISSION_DENIED` |
| 8 | `/listings/archived-1` (update) | **Terminal State Regression**: Owner tries to reactivate an `'archived'` listing. | `PERMISSION_DENIED` |
| 9 | `/inquiries/orphan-1` | **Orphaned Inquiry**: Create inquiry pointing to a non-existent `listingId`. | `PERMISSION_DENIED` |
| 10 | `/inquiries/wrong-seller` | **Seller Mismatch**: Create inquiry where `sellerId` does not match listing `ownerId`. | `PERMISSION_DENIED` |
| 11 | `/inquiries/i1` (update) | **Unauthorized State Change**: Buyer tries to mark their own inquiry `'acknowledged'`. | `PERMISSION_DENIED` |
| 12 | `/users/user_B` (get) | **PII Blanket Read**: Signed-in user A attempts to read user B's private `/users/user_B` doc. | `PERMISSION_DENIED` |
