# Creator Hub Firestore Security Specification

## 1. Data Invariants
1. **Workspace Isolation**: Every document lives under `/users/{userId}` and is readable/writable strictly by the verified authenticated owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`).
2. **Master Gate Relational Sync**: Every subcollection write (`/users/{userId}/accounts/{platformId}` and `/users/{userId}/posts/{postId}`) verifies `exists(/databases/$(database)/documents/users/$(userId))`.
3. **Immutable Ownership & Timestamps**: `ownerId` must equal `request.auth.uid` on create and remain unchanged on update. `createdAt` must equal `request.time` on create and remain immutable. `updatedAt` must equal `request.time` on both create and update.
4. **Terminal State Locking**: Once a `CreatorPost` reaches `status == 'published'`, it cannot be mutated back to `'scheduled'` or modified in place (only deleted from history by its owner).
5. **Strict Payload & Array Bounds**: Strings have explicit `.size()` caps (`title <= 100`, `description <= 2200`, `thumbnailUrl <= 100000`), arrays are bounded (`hashtags <= 20`, `platforms` 1–3 items from `['youtube', 'instagram', 'facebook']`), and `keys().hasAll` + `keys().hasOnly` block shadow fields.

## 2. Adversarial "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Read or write `/users/userA/posts/post1` with `request.auth == null`.
2. **Unverified Email Write**: Write `/users/userA` with `request.auth.token.email_verified == false`.
3. **Cross-User Read (`get`/`list`)**: User B tries to `get` or `list` `/users/userA/posts`.
4. **Owner Spoofing on Create**: User A tries to create `/users/userA/posts/post1` with `ownerId: "userB"`.
5. **Shadow Field Injection**: User A creates `/users/userA` with extra field `isAdmin: true`.
6. **ID Poisoning**: User A creates `/users/userA/posts/../../evil` or an ID > 128 chars.
7. **Unbounded Title / Denial of Wallet**: User A creates a post with `title` of 5,000 characters (> 100).
8. **Invalid Platform Injection**: User A creates a post with `platforms: ["tiktok"]` (not in allowlist).
9. **Client Timestamp Forgery**: User A creates a post with `createdAt` set to a past timestamp instead of `request.time`.
10. **Immutable Owner Mutation**: User A updates a scheduled post attempting to change `ownerId` or `createdAt`.
11. **Terminal State Bypass**: User A attempts to update a post where `resource.data.status == 'published'` back to `'scheduled'`.
12. **Orphaned Subcollection Write**: User A attempts to create `/users/userA/posts/post1` before `/users/userA` exists.
