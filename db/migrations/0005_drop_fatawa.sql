-- The fatwa feature (visitors' questions and the sheikhs' answers) was removed from the app.
-- This deletes all questions and answers for good; restore a backup to get them back.
-- Accounts stay, including sheikh and visitor ones, but only admins can use the dashboard.
drop table questions;
drop type question_status;
