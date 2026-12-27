/* Inzira sync.
 *
 * Moves the learner's progress between the device and Supabase, and reads the
 * plan (free/full) from the profiles table. Everything is optional: with no
 * cloud key, or signed out, every call is a no-op and the app stays offline.
 *
 * Uses the Supabase REST (PostgREST) endpoints directly, so there is no SDK.
 */
(function () {
  const cfg = window.INZIRA_CLOUD || {};
  const cloudOn = !!(cfg.url && cfg.anonKey);
  const base = (cfg.url || "").replace(/\/$/, "");
  const PROGRESS = cfg.progressTable || "progress";
  const PROFILES = cfg.profilesTable || "profiles";
  const PAYMENTS = cfg.paymentsTable || "payments";
  const IREMBO = "irembo_requests";
  const IREMBO_SERVICES = "irembo_services";
  const IREMBO_JOBS = "irembo_jobs";

  function auth() { return window.INZIRA_AUTH; }
  function available() { return cloudOn && !!(auth() && auth().current()); }

  function headers(withAuth) {
    const h = { "apikey": cfg.anonKey, "Content-Type": "application/json" };
    const s = auth() && auth().session && auth().session();
    if (withAuth && s && s.accessToken) h["Authorization"] = "Bearer " + s.accessToken;
    return h;
  }
  async function api(path, opts, retried) {
    opts = opts || {};
    const withAuth = !!(opts.headers && opts.headers.Authorization);
    // Exchange an expired access token (refresh token) before the call so a
    // reopened PWA keeps syncing and can refresh its paid content key.
    let sessionOk = true;
    if (withAuth && auth() && auth().ensureSession) {
      try { sessionOk = (await auth().ensureSession(120)) !== false; } catch (e) { sessionOk = true; }
    }
    let reqOpts = opts;
    if (withAuth) {
      const s = auth() && auth().session && auth().session();
      if (s && s.accessToken) {
        reqOpts = Object.assign({}, opts, { headers: Object.assign({}, opts.headers, { "Authorization": "Bearer " + s.accessToken }) });
      }
    }
    const res = await fetch(base + path, reqOpts);
    if (res.status === 401 && withAuth && !retried && sessionOk && auth() && auth().refreshSession) {
      // The token was rejected mid-flight (clock skew or rotation in another
      // tab): refresh once and replay the same request with the new token.
      let ok = false;
      try { ok = await auth().refreshSession(); } catch (e) { ok = false; }
      const s2 = ok && auth().session && auth().session();
      if (s2 && s2.accessToken) {
        return api(path, Object.assign({}, opts, { headers: Object.assign({}, opts.headers, { "Authorization": "Bearer " + s2.accessToken }) }), true);
      }
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    if (!res.ok) throw new Error((data && (data.message || data.hint || data.error)) || ("HTTP " + res.status));
    return data;
  }
  function userId() {
    const s = auth() && auth().session && auth().session();
    return s && s.userId;
  }

  /* --------------------------------------------------------------- plan */
  async function loadProfile() {
    if (!available()) return null;
    const id = userId();
    const cols = ["plan", "name", "phone", "school_code", "plan_expires", "role"];
    // Step down through the columns that may not exist on an older database.
    for (let n = cols.length; n >= 3; n--) {
      try {
        const rows = await api(`/rest/v1/${PROFILES}?id=eq.${id}&select=${cols.slice(0, n).join(",")}`, { headers: headers(true) });
        return rows && rows[0] ? rows[0] : null;
      } catch (e) {
        if (n === 3) throw e;
        // Only a missing column justifies asking for fewer columns; auth,
        // network and server errors must surface (and never re-trigger a
        // token refresh) instead of being retried three times.
        const msg = String((e && e.message) || e || "");
        if (!/column|schema cache|does not exist|42703|PGRST204/i.test(msg)) throw e;
      }
    }
    return null;
  }

  // Update the signed-in learner's own profile. Phase 0 only permits name and
  // phone; entitlement fields are server-owned. The old upsert is deliberately
  // gone so an old cached client cannot insert plan/role/school_code.
  async function updateProfile(fields) {
    if (!available()) return false;
    const id = userId();
    const allowed = {};
    if (fields && typeof fields.name === "string") allowed.name = fields.name;
    if (fields && typeof fields.phone === "string") allowed.phone = fields.phone;
    if (!Object.keys(allowed).length) return false;
    await api(`/rest/v1/${PROFILES}?id=eq.${id}`, {
      method: "PATCH",
      headers: Object.assign(headers(true), { "Prefer": "return=minimal" }),
      body: JSON.stringify(allowed)
    });
    return true;
  }

  /* --------------------------------------------------------- entitlement */
  // The server is the only authority for plan, expiry, school and role. The
  // response is cached by the app with a short offline window.
  async function entitlement(deviceId) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/get_entitlement`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify({ p_device_id: deviceId || null })
    });
  }

  /* ----------------------------------------------------------- progress */
  function merge(local, remote) {
    if (!remote) return local;
    if (!local) return remote;
    const out = Object.assign({}, local);
    const maxNum = (a, b) => Math.max(Number(a) || 0, Number(b) || 0);

    out.answered = maxNum(local.answered, remote.answered);
    out.correct = maxNum(local.correct, remote.correct);
    out.streak = maxNum(local.streak, remote.streak);

    // topics: keep the best counts per topic
    out.topics = Object.assign({}, local.topics || {});
    Object.entries(remote.topics || {}).forEach(([k, v]) => {
      const cur = out.topics[k] || { seen: 0, correct: 0 };
      out.topics[k] = { seen: maxNum(cur.seen, v.seen), correct: maxNum(cur.correct, v.correct) };
    });

    // seen: union
    out.seen = Object.assign({}, remote.seen || {}, local.seen || {});

    // exams: union by date
    const byDate = {};
    [...(remote.exams || []), ...(local.exams || [])].forEach((e) => { if (e && e.date) byDate[e.date] = e; });
    out.exams = Object.values(byDate).sort((a, b) => String(a.date).localeCompare(String(b.date))).slice(-50);

    // device settings stay local: lang, reviewer, and UI preferences.
    return out;
  }

  async function pull() {
    if (!available()) return null;
    const id = userId();
    const rows = await api(`/rest/v1/${PROGRESS}?user_id=eq.${id}&select=data,updated_at`, { headers: headers(true) });
    return rows && rows[0] ? rows[0].data : null;
  }

  async function push(data) {
    if (!available()) return false;
    const id = userId();
    await api(`/rest/v1/${PROGRESS}?on_conflict=user_id`, {
      method: "POST",
      headers: Object.assign(headers(true), { "Prefer": "resolution=merge-duplicates,return=minimal" }),
      body: JSON.stringify({ user_id: id, data, updated_at: new Date().toISOString() })
    });
    return true;
  }

  /* ----------------------------------------------------------- payments */
  // A claim that the learner paid. The server only ever accepts 'pending'.
  async function submitPayment(row) {
    if (!available()) throw new Error("offline");
    const id = userId();
    const body = {
      user_id: id,
      plan: row.plan,
      amount: row.amount,
      ref: row.ref,
      txn: row.txn || null,
      phone: row.phone || null,
      status: "pending"
    };
    const rows = await api(`/rest/v1/${PAYMENTS}?select=*`, {
      method: "POST",
      headers: Object.assign(headers(true), { "Prefer": "return=representation" }),
      body: JSON.stringify(body)
    });
    return rows && rows[0] ? rows[0] : null;
  }

  // RLS decides the scope: own rows for a learner, every row for an admin.
  async function listPayments(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/${PAYMENTS}?select=*&order=created_at.desc&limit=${limit || 50}`, { headers: headers(true) })) || [];
  }

  async function approvePayment(id) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/approve_payment`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify({ p_payment: id })
    });
  }

  async function rejectPayment(id, note) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/reject_payment`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify({ p_payment: id, p_note: note || null })
    });
  }

  /* -------------------------------------------- Irembo services + automation */
  // Server-owned service catalog (fees, status, adapter_mode). Read-only for
  // learners; the request trigger copies official/service fees and adapter
  // mode from this table so the browser never sets prices.
  async function listIremboServices() {
    if (!available()) throw new Error("offline");
    return (await api(`/rest/v1/${IREMBO_SERVICES}?select=*&order=sort_order.asc,code.asc`, { headers: headers(true) })) || [];
  }

  // A claim for the Inzira service fee plus the learner's Irembo application
  // details. The server trigger fills official_fee_rwf, amount and adapter_mode
  // from irembo_services; RLS rejects anything except status 'pending' and no
  // admin fields. national_id is sent only when the adapter needs it (handoff
  // does not) and is cleared automatically when the request closes.
  // Never add an ID photo, Irembo password/OTP or vaccination certificate.
  async function submitIremboRequest(row) {
    if (!available()) throw new Error("offline");
    const id = userId();
    const body = {
      user_id: id,
      ref: row.ref,
      service_code: row.service_code,
      exam_language: row.exam_language,
      test_mode: row.test_mode,
      district: row.district,
      test_center: row.test_center || null,
      preferred_date: row.preferred_date,
      preferred_time: row.preferred_time || "any",
      alt_date: row.alt_date || null,
      national_id: row.national_id || null,
      contact_phone: row.contact_phone,
      contact_email: row.contact_email || null,
      notes: row.notes || null,
      txn: row.txn,
      pay_phone: row.pay_phone,
      amount: row.service_fee_rwf,
      official_fee_rwf: row.official_fee_rwf,
      status: "pending"
    };
    const rows = await api(`/rest/v1/${IREMBO}?select=*`, {
      method: "POST",
      headers: Object.assign(headers(true), { "Prefer": "return=representation" }),
      body: JSON.stringify(body)
    });
    return rows && rows[0] ? rows[0] : null;
  }

  // RLS scopes this: own rows for a learner, all rows for an admin.
  async function listIremboRequests(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/${IREMBO}?select=*&order=created_at.desc&limit=${limit || 50}`, { headers: headers(true) })) || [];
  }

  // RLS: a learner sees jobs for their own requests; an admin sees all.
  async function listIremboJobs(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/${IREMBO_JOBS}?select=*&order=created_at.desc&limit=${limit || 50}`, { headers: headers(true) })) || [];
  }

  async function adminDecideIremboRequest(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_decide_irembo_request`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify({ p_id: row.id, p_status: row.status, p_note: row.note || null })
    });
  }

  async function adminRequeueIremboJob(requestId) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_requeue_irembo_job`, {
      method: "POST",
      headers: headers(true),
      body: JSON.stringify({ p_request_id: requestId })
    });
  }

  /* ------------------------------------------------------------ directory */
  // Admin only (RLS profiles_select_admin). Returns [] if the caller is not an
  // administrator or the policy has not been applied yet.
  async function listProfiles(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/${PROFILES}?select=*&order=created_at.desc&limit=${limit || 200}`, { headers: headers(true) })) || [];
  }

  /* ------------------------------------------------------------ admin schools */
  // Phase 1: school records, staff memberships, school payments and reviews.
  // Every call is an admin-gated security-definer RPC.
  async function adminSchools() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/admin_schools`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function adminSchoolDetail(id) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/admin_school_detail`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_school_id: id })
    });
  }
  async function adminCreateSchool(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_create_school`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }
  async function adminUpdateSchool(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_update_school`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }
  async function adminUpsertSchoolMember(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_upsert_school_member`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }
  async function adminRevokeSchoolMember(id) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_revoke_school_member`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_member_id: id })
    });
  }
  async function adminCreateSchoolPayment(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_create_school_payment`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }
  async function adminDecideSchoolPayment(id, approve, note) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_decide_school_payment`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_payment_id: id, p_approve: approve, p_note: note || null })
    });
  }
  async function adminCreateSchoolReview(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_create_school_review`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }
  async function adminDecideSchoolReview(id, status) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_decide_school_review`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_review_id: id, p_status: status })
    });
  }

  /* ---------------------------------------------------------- school staff */
  // Phase 2 read-only school RPCs for owners/instructors.
  async function schoolMe() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/school_me`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function schoolOverview() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/school_overview`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function schoolPaymentsMine() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/school_payments_mine`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function schoolSubmitReview(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/school_submit_review`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }

  /* ------------------------------------------------------ Phase 3 learner */
  async function schoolMyData() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/my_school_data`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function schoolJoin(code) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/request_school_seat`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_code: code })
    });
  }
  async function schoolCancelRequest() {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/cancel_school_request`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function schoolLeaveSeat() {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/leave_school_seat`, {
      method: "POST", headers: headers(true), body: "{}"
    });
  }
  async function schoolRoster() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/school_roster`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function schoolRequests() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/school_requests`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function schoolApproveLearner(memberId) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/school_approve_learner`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_member_id: memberId })
    });
  }
  async function schoolRevokeLearner(memberId) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/school_revoke_learner`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_member_id: memberId })
    });
  }
  async function schoolDeclineRequest(memberId) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/school_decline_request`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_member_id: memberId })
    });
  }
  async function schoolTouchLastSeen() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/touch_last_seen`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function recordMockResult(row) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/record_mock_result`, {
      method: "POST", headers: headers(true), body: JSON.stringify(row)
    });
  }

  /* ---------------------------------------------------------- metrics */
  async function recordEvents(events) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/record_events`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_events: events })
    });
  }
  async function adminInsights(days) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/admin_insights`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_days: days || 14 })
    });
  }

  /* ---------------------------------------------------- notifications */
  async function notificationsList(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/notifications_list`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_limit: limit || 30 })
    })) || [];
  }
  async function notificationsUnreadCount() {
    if (!available()) return 0;
    return (await api(`/rest/v1/rpc/notifications_unread_count`, { method: "POST", headers: headers(true), body: "{}" })) || 0;
  }
  async function notificationMarkRead(id) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/notification_mark_read`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id }) });
  }
  async function adminNotificationSend(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_notification_send`, { method: "POST", headers: headers(true), body: JSON.stringify(row) });
  }
  async function adminNotificationsList(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/admin_notifications_list`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_limit: limit || 40 }) })) || [];
  }

  /* -------------------------------------------------- receipts (5F) */
  async function myReceipts() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/my_receipts`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }

  /* -------------------------------------------------- renewal (5E) */
  async function renewalNotice() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/renewal_notice`, { method: "POST", headers: headers(true), body: "{}" });
  }

  /* ------------------------------------------------ certificates (5G) */
  async function certificateStatus() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/certificate_status`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function issueCertificate() {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/issue_certificate`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function verifyCertificate(code) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/verify_certificate`, { method: "POST", headers: headers(false), body: JSON.stringify({ p_code: code }) });
  }
  async function adminCertificatesList(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/admin_certificates_list`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_limit: limit || 60 }) })) || [];
  }
  async function adminCertificateRevoke(id, reason) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_certificate_revoke`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id, p_reason: reason || null }) });
  }

  /* ---------------------------------------------------- support (5B) */
  async function supportCreate(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/support_create`, { method: "POST", headers: headers(true), body: JSON.stringify(row) });
  }
  async function supportListMine() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/support_list_mine`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function supportThread(id) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/support_thread`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id }) });
  }
  async function supportReply(id, body) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/support_reply`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id, p_body: body }) });
  }
  async function adminSupportList(limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/admin_support_list`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_limit: limit || 60 }) })) || [];
  }
  async function adminSupportReply(id, body, status) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_support_reply`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id, p_body: body, p_status: status || null }) });
  }
  async function adminSupportResolve(id, status) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_support_resolve`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id, p_status: status }) });
  }

  /* ------------------------------------------------------------ FAQ */
  async function faqList() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/faq_list`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function adminFaqList() {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/admin_faq_list`, { method: "POST", headers: headers(true), body: "{}" })) || [];
  }
  async function adminFaqSave(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_faq_save`, { method: "POST", headers: headers(true), body: JSON.stringify(row) });
  }
  async function adminFaqDelete(id) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_faq_delete`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_id: id }) });
  }

  /* --------------------------------------- question review overlay (6A) */
  // Approved corrections + approved material associations, tier-filtered.
  async function getCorrections() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/get_corrections`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function adminContentKey() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/admin_content_key`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function adminQuestionBankState() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/admin_question_bank_state`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function adminQuestionState(id) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/admin_question_state`, { method: "POST", headers: headers(true), body: JSON.stringify({ p_question_id: id }) });
  }
  async function adminQuestionSubmit(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_question_submit`, { method: "POST", headers: headers(true), body: JSON.stringify(row) });
  }
  async function adminQuestionCorrectionDecide(id, approve, note) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_question_correction_decide`, {
      method: "POST", headers: headers(true),
      body: JSON.stringify({ p_correction_id: id, p_approve: !!approve, p_note: note || null })
    });
  }
  async function adminQuestionReviewSet(id, status, note) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_question_review_set`, {
      method: "POST", headers: headers(true),
      body: JSON.stringify({ p_question_id: id, p_status: status, p_note: note || null })
    });
  }
  async function adminMaterialDecide(row) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_material_decide`, { method: "POST", headers: headers(true), body: JSON.stringify(row) });
  }
  async function adminLearningMaterialsSet(enabled) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_learning_materials_set`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_enabled: !!enabled })
    });
  }
  async function adminQuestionEvents(id, limit) {
    if (!available()) return [];
    return (await api(`/rest/v1/rpc/admin_question_events`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_question_id: id, p_limit: limit || 100 })
    })) || [];
  }
  async function adminQuestionHide(id, hidden) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/admin_question_hide`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_question_id: id, p_hidden: !!hidden })
    });
  }
  async function recordMockAttempt(row) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/record_mock_attempt`, { method: "POST", headers: headers(true), body: JSON.stringify(row) });
  }
  async function adminExamStats(min) {
    if (!available()) return null;
    return api(`/rest/v1/rpc/admin_exam_stats`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_min: min || 10 })
    });
  }

  /* ------------------------------------------------ referrals (Phase 13) */
  // Server-authoritative referral trials: invite code, redeem, banked 40-min
  // passes and the explicit "Start 40 min" call. No client-side bookkeeping.
  async function referralStatus() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/referral_status`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function referralRedeem(code) {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/referral_redeem`, {
      method: "POST", headers: headers(true), body: JSON.stringify({ p_code: String(code || "") })
    });
  }
  async function startReferralTrial() {
    if (!available()) throw new Error("offline");
    return api(`/rest/v1/rpc/start_referral_trial`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function referralAdminState() {
    if (!available()) return null;
    return api(`/rest/v1/rpc/referral_admin_state`, { method: "POST", headers: headers(true), body: "{}" });
  }
  async function adminReferralsSet(enabled, trialsEnabled) {
    if (!available()) throw new Error("offline");
    const body = {};
    if (typeof enabled === "boolean") body.p_enabled = enabled;
    if (typeof trialsEnabled === "boolean") body.p_trials_enabled = trialsEnabled;
    return api(`/rest/v1/rpc/admin_referrals_set`, { method: "POST", headers: headers(true), body: JSON.stringify(body) });
  }

  window.INZIRA_SYNC = {
    available, pull, push, merge, loadProfile, updateProfile,
    entitlement,
    referralStatus, referralRedeem, startReferralTrial, referralAdminState, adminReferralsSet,
    submitPayment, listPayments, approvePayment, rejectPayment, listProfiles,
    listIremboServices, submitIremboRequest, listIremboRequests, listIremboJobs,
    adminDecideIremboRequest, adminRequeueIremboJob,
    adminSchools, adminSchoolDetail, adminCreateSchool, adminUpdateSchool,
    adminUpsertSchoolMember, adminRevokeSchoolMember,
    adminCreateSchoolPayment, adminDecideSchoolPayment,
    adminCreateSchoolReview, adminDecideSchoolReview,
    schoolMe, schoolOverview, schoolPaymentsMine, schoolSubmitReview,
    schoolMyData, schoolJoin, schoolCancelRequest, schoolLeaveSeat,
    schoolRoster, schoolRequests, schoolApproveLearner, schoolRevokeLearner,
    schoolDeclineRequest, schoolTouchLastSeen,
    recordMockResult, recordEvents, adminInsights,
    faqList, adminFaqList, adminFaqSave, adminFaqDelete,
    notificationsList, notificationsUnreadCount, notificationMarkRead,
    adminNotificationSend, adminNotificationsList, myReceipts, renewalNotice,
    supportCreate, supportListMine, supportThread, supportReply,
    adminSupportList, adminSupportReply, adminSupportResolve,
    certificateStatus, issueCertificate, verifyCertificate,
    adminCertificatesList, adminCertificateRevoke,
    getCorrections, adminContentKey, adminQuestionBankState, adminQuestionState,
    adminQuestionSubmit, adminQuestionCorrectionDecide, adminQuestionReviewSet,
    adminMaterialDecide, adminLearningMaterialsSet, adminQuestionEvents,
    adminQuestionHide, recordMockAttempt, adminExamStats
  };
})();
