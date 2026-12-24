/* Server-side configuration for the AdMob mock-reward API.
 * The Supabase anon key is a public client key (also shipped in
 * data/cloud.config.js); the reward table is only reachable through the
 * security-definer RPCs, and mock content is released only by the Vercel
 * function after Google's SSV signature is verified. No service-role key is
 * needed in this API. Environment variables can override the defaults.
 */
const SUPABASE_URL = process.env.SUPABASE_URL || "https://zmvxpatscxkvwymthkgc.supabase.co";
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InptdnhwYXRzY3hrdnd5bXRoa2djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0NjU3MDgsImV4cCI6MjExMTA0MTcwOH0.HxD27wVpuUvSrT-6ObObB2FWMcDplRX_v5-C6Btbp_4";

const REWARDED_AD_UNIT_ID = process.env.ADMOB_REWARDED_UNIT_ID ||
  "ca-app-pub-3427481903584171/5892852166";

module.exports = {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  REWARDED_AD_UNIT_ID,
  SSV_KEYS_URL: "https://gstatic.com/admob/reward/verifier-keys.json",
};
