/* Inzira Irembo adapter registry.
 *
 * The catalog row (`irembo_services.adapter_mode`) decides how a request is
 * fulfilled. The UI, database and worker queue stay the same when a service
 * moves from the selector automation foundation (`automation`) to an official
 * Irembo API integration (`api`) later.
 *
 * Adapter contract:
 *   mode               database adapter_mode value
 *   needsNationalId    collect the 16-digit National ID number in the request
 *   learnerCanComplete learner may close the request themselves
 *   completionSource   who confirms completion: automation | api | learner | admin
 *   usesJobQueue       a queued job row is created when the service fee is verified
 *   officialSiteUrl    official Irembo page (used for handoff/fallback links)
 */
(function () {
  "use strict";

  const OFFICIAL_SITE = "https://irembo.gov.rw/home/citizen/all_services";

  const MODES = {
    automation: {
      mode: "automation",
      needsNationalId: true,
      learnerCanComplete: false,
      completionSource: "automation",
      usesJobQueue: true
    },
    api: {
      mode: "api",
      needsNationalId: true,
      learnerCanComplete: false,
      completionSource: "api",
      usesJobQueue: true
    },
    handoff: {
      mode: "handoff",
      needsNationalId: false,
      learnerCanComplete: false,
      completionSource: "admin",
      usesJobQueue: false
    }
  };

  function forService(service) {
    const mode = service && service.adapter_mode;
    return MODES[mode] || MODES.automation;
  }

  window.INZIRA_IREMBO = { OFFICIAL_SITE, MODES, forService };
})();
