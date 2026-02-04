# Database Fix Scripts

This directory contains scripts to fix database issues.

## Fix Registration Token Duplicate Key Error

The error `E11000 duplicate key error collection: test.hrregistrations index: registrationToken_1 dup key: { registrationToken: null }` occurs because there are multiple documents with `registrationToken: null` and the database has a unique index on this field.

### Steps to Fix:

1. **First, run the cleanup script to remove duplicate documents:**
   ```bash
   cd HR-system-backend
   node scripts/cleanup-null-registration-tokens.js
   ```

2. **Then, run the index fix script to recreate the index properly:**
   ```bash
   node scripts/fix-registration-token-index.js
   ```

3. **Restart your backend server:**
   ```bash
   npm start
   ```

### What These Scripts Do:

#### cleanup-null-registration-tokens.js
- Finds all documents with `registrationToken: null`
- If multiple documents exist, keeps only the most recent one
- Deletes duplicate documents to resolve the unique constraint violation

#### fix-registration-token-index.js
- Drops the existing `registrationToken` index
- Creates a new sparse unique index that properly handles null values
- Verifies the index was created correctly

### Prevention:

The model has been updated to include `sparse: true` in the index definition, which will prevent this issue from occurring in the future. The `sparse: true` option tells MongoDB to only index documents that have the field present (not null).

### Alternative Solutions:

If you prefer not to delete documents, you can:

1. **Generate unique tokens for existing documents:**
   ```javascript
   // Update all documents with null registrationToken to have unique tokens
   db.hrregistrations.updateMany(
     { registrationToken: null },
     { $set: { registrationToken: ObjectId().toString() } }
   )
   ```

2. **Remove the unique constraint entirely** (not recommended for security)

3. **Use a different field for the unique constraint** (like email, which is already unique)

### Verification:

After running the scripts, you can verify the fix by:

1. Checking that only one document has `registrationToken: null`
2. Confirming the index is sparse and unique
3. Testing the free trial registration functionality

```bash
# Check the index
db.hrregistrations.getIndexes()

# Check documents with null registrationToken
db.hrregistrations.find({ registrationToken: null }).count()
``` 