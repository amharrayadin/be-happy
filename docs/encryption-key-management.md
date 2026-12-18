# Encryption key management

Be Happy uses AES-256-GCM for note content, encrypted tag arrays, and per-user data keys. Each encryption uses a fresh 12-byte IV and stores the ciphertext, IV, and authentication tag together in the database fields.

## Master key setup and backup

Generate a 32-byte key encoded as base64:

```sh
openssl rand -base64 32
```

Set the result as `MASTER_KEY` in local `.env.local` and in the deployment secret store. Keep an access-controlled backup outside the repository. Do not commit the key or paste it into logs, support tickets, or chat. The same key must remain available to decrypt existing user keys after a restart or deployment.

## Rotation

The stored `kekVersion` identifies the master-key format used to wrap a user's DEK. The current implementation supports version `1` only. **Do not replace `MASTER_KEY` in an environment with user data yet.** A safe rotation requires adding support for both the old and new versions, unwrapping every stored DEK with its old key, wrapping it with the new key, verifying the row updates, and only then retiring the old key. Note ciphertext does not need to be rewritten because note DEKs stay the same.

For a lost master key there is no recovery path: wrapped DEKs and the notes encrypted with them cannot be recovered. Backups should be tested through a controlled restore before launch.
