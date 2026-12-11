
BEGIN;

-- 1. Allow only one ACTIVE owner per company.
-- Suspended former owners remain in the membership history.

DROP INDEX company_members_one_owner_idx;

CREATE UNIQUE INDEX company_members_one_active_owner_idx
ON company_members(company_id)
WHERE role = 'owner' AND status = 'active';


-- 2. Ensure employee invitation issuers belong to the company.
-- Active membership and owner permissions will also be checked
-- by the application before an invitation is created.

ALTER TABLE company_invitations
ADD CONSTRAINT company_invitations_inviter_membership_fkey
FOREIGN KEY (company_id, invited_by_user_id)
REFERENCES company_members(company_id, user_id)
ON DELETE RESTRICT;

CREATE INDEX company_invitations_inviter_membership_idx
ON company_invitations(company_id, invited_by_user_id);


-- 3. Ensure a batch creator has a membership record
-- in the company associated with that batch.

ALTER TABLE batches
ADD CONSTRAINT batches_creator_membership_fkey
FOREIGN KEY (company_id, created_by_user_id)
REFERENCES company_members(company_id, user_id)
ON DELETE RESTRICT;

CREATE INDEX batches_creator_membership_idx
ON batches(company_id, created_by_user_id);


-- 4. An invitation cannot be accepted and revoked simultaneously.

ALTER TABLE company_invitations
ADD CONSTRAINT company_invitations_not_accepted_and_revoked_check
CHECK (
    accepted_at IS NULL OR revoked_at IS NULL
);

COMMIT;
