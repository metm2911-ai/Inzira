-- Rollback for phase 12 (AdMob rewarded SSV mock unlocks).
-- Drops the reward functions and table. The mock pack in api/_data is
-- deployed with the API function and is removed by the next deploy if the
-- feature is reverted.
begin;

drop function if exists public.ad_mock_reward_consume(text, text, integer);
drop function if exists public.ad_mock_reward_claim_info(text, text, integer);
drop function if exists public.ad_mock_reward_ssv_store(text, text, text, text, integer, text, text);
drop function if exists public.ad_mock_reward_start(text, integer, text);
drop table if exists public.ad_mock_rewards;

commit;
