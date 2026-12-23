-- Rollback for Phase 9 Irembo intake. Drops the new table and RPC and removes
-- the seeded FAQ article. Existing learner/payment data is not touched.
begin;

drop function if exists public.admin_decide_irembo_request(uuid, text, text);
drop table if exists public.irembo_requests;

delete from public.faq_articles
where title_en = 'Does Inzira help me register for the test on Irembo?';

commit;
