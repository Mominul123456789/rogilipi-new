# রোগীলিপি V6 — Final Source Backup

**Backup date:** 09 December 2026  
**Project:** RogiLipi — Smart Homeopathic Case Taking & Analysis Platform  
**GitHub repository:** https://github.com/Mominul123456789/rogilipi-new  
**Branch / commit reference:** `update-v6` / `def3be` (from the owner's Codespaces screenshots)  
**Netlify site:** `rogilipi-new.netlify.app`

## এই ZIP-এ কী আছে

এটি একটি পূর্ণ source-tree backup; শুধু patch ZIP নয়। তৈরি করা হয়েছে সংরক্ষিত `RogiLipi_V6_React_Core_Preview_3.zip` source snapshot-এর উপর `Rogilipi_Cloud_History_Final.zip`-এর ২৬টি manifest-verified file change প্রয়োগ করে। Original এবং Premium — ২২+২২টি category WebP image, embedded case hero, পূর্বের application source, tests ও setup files অক্ষত রাখা হয়েছে।

- Book-free V6 application source; ১৯০ রোগের Case Taking catalogue ও question assets
- চারটি external AI integration ও doctor-controlled analysis flow-এর source
- Inbox, Prescription, Patient Master, History/Follow-up ও existing Offline Doctor Vault code
- React/TypeScript source, existing JS controllers, Netlify Functions ও Edge Functions
- Consolidated Internal Inbox + Cloud History source changes
- Permanent Delete safeguards and PWA/service-worker assets
- Existing SQL/setup/migration files, tests, QA reports and preservation reports
- `release-evidence/cloud-history-patch/`-এ original patch manifest, installer, recovery assets ও patch instructions

## Backup provenance and integrity

- Base source archive: `RogiLipi_V6_React_Core_Preview_3.zip`
- Applied final patch: `Rogilipi_Cloud_History_Final.zip`
- Every overlaid patch file was checked against its SHA-256 `after` value in the original patch manifest.
- The exact embedded case hero and all 22 original + 22 premium category images were checked.
- The source tree does not include `.git`, `node_modules`, `.env`, private API keys, service-role keys, or patient-record exports. `package-lock.json` was not present in the saved source snapshot, so it is not fabricated in this backup.
- A source-file hash manifest is provided as `SOURCE_SHA256SUMS.txt`.

## Important release status

This is the `update-v6` source/preview backup, **not confirmation that V6 is live in Production**. The owner's 09 Dec 2026 Netlify screenshot showed the V6 Deploy Preview as **Ready**, while the V5 deployment was still marked **Live** and PR #2 was open. Do not assume Production has been upgraded.

The owner's latest Codespaces screenshots showed `npm run verify` reporting **113 tests passed, 0 failed**, followed by successful production build output for the React entry points. In this packaging session, the assembled source was independently tested with `npm test`: **122 tests passed, 0 failed, 0 skipped**. A local `npm run build` attempt could not complete because this packaging runtime did not have the React / React DOM dependencies installed; this is an environment/dependency-install limitation, not a passing local build. The owner's Codespaces screenshot is the evidence of the earlier successful build. This ZIP was assembled from the saved source snapshot and the hash-verified final patch; it was not pulled afresh from the live GitHub branch in this packaging session.

## Restore / build instructions

1. Extract the ZIP into a new folder. Do not overwrite the existing production repository or live patient data.
2. Use Node.js **22.16 or later**.
3. Run `npm install` (the saved source snapshot did not contain `node_modules` or `package-lock.json`; `package.json` pins the direct dependency versions and npm will install the required packages).
4. Run `npm run verify`. Stop if any test or build step fails.
5. Test in a separate Netlify Deploy Preview using synthetic test patients only.
6. Before any Supabase migration, take a secure database backup and test the migration in an isolated Supabase project first.
7. Only merge to `main` / deploy Production after owner review, backup verification, and complete Preview acceptance testing.

## Environment variables and keys

Secrets are intentionally not included in this ZIP. Configure them only in Netlify's protected server-side environment scopes. The Cloud History update requires `RL_HISTORY_KEY` as a random 32-byte value encoded as 64 hexadecimal characters. Keep it private and backed up securely; do not place it in source code, frontend `VITE_` variables, GitHub, or chat. Existing Supabase settings such as `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_UID`, and `INTAKE_RATE_SECRET` must be configured with the correct scopes. Never expose the service-role key to the browser.

## Cloud History migration and limitations

The source includes `Rogilipi_Cloud_History_Setup.sql` and `internal_inbox_v6_migration.sql`. These are not executed automatically. Do not reset the existing database or rerun the original fresh-project `supabase.sql` as a shortcut. Review the migration, take a database backup, and test it on a separate project before production use.

Cloud History is server-side AES-256-GCM encrypted with owner-only API access and revision checks; it is **not end-to-end encryption**. The migration does not bring attachments/PDF blobs, unsaved drafts, doctor settings, or the separate passphrase-protected Offline Doctor Vault into the Rx Studio cloud-history table. Existing vault/outbox behavior remains separate. Existing browser storage remains local and retains its previous storage/privacy limits. Each patient history group is limited to 700,000 bytes; oversized groups remain local and are reported unsynced. Cross-device restoration is subject to browser storage capacity. No live clinical data was used in tests.

## Reminder

Keep the old app, existing browser storage and patient backups intact until a verified migration and restore test has succeeded. This ZIP is a code backup; it is not a backup of Supabase patient data, browser IndexedDB/localStorage, Netlify environment variables, or encryption keys.
