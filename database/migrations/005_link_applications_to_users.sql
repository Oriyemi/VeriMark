ALTER TABLE company_applications
ADD COLUMN applicant_user_id TEXT
REFERENCES "user"("id")
ON DELETE RESTRICT;

CREATE INDEX company_applications_applicant_user_idx
ON company_applications(applicant_user_id);

CREATE UNIQUE INDEX company_applications_one_pending_per_user_idx
ON company_applications(applicant_user_id)
WHERE status IN ('pending', 'more_info');