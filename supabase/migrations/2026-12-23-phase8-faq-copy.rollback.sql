-- Rollback for Phase 8 FAQ copy: restore the 2026-12-05 seed wording for the
-- three edited articles. (Fresh installs also have Phase 5c seed; this file is
-- only for reverting the Phase 8 text update.)
begin;

update public.faq_articles
set title_rw = $t$Inzira ikora nta internet?$t$,
    title_en = $t$Does Inzira work without internet?$t$,
    title_fr = $t$Inzira fonctionne-t-elle sans internet ?$t$,
    body_rw = $t$Yego. Inzira ikora nta internet: amasomo, ibibazo n'ibyapa ubona kubitswe kuri telefone. Ibiri mu buntu bucyuye kwemezwa bikururwa rimwe, hanyuma bikore nta internet kugeza igihe birangiye.$t$,
    body_en = $t$Yes. The app is offline-first: the lessons, questions and signs you have access to are stored on the device. Premium content downloads once after your access is confirmed, then works offline until it expires.$t$,
    body_fr = $t$Oui. L'application fonctionne hors ligne : les leçons, questions et panneaux auxquels vous avez accès sont stockés sur l'appareil. Le contenu premium se télécharge une fois après confirmation, puis fonctionne hors ligne jusqu'à expiration.$t$,
    updated_at = now()
where category = 'learning';

update public.faq_articles
set title_rw = $t$Ninjira nte mu ishuri ryanjye?$t$,
    title_en = $t$How do I join my school?$t$,
    title_fr = $t$Comment rejoindre mon école ?$t$,
    body_rw = $t$Fungura Ishuri, wandike kode y'ishuri yawe, wohereze ubusabe. Nyir'ishuri arawemeza. Nyuma yo kwemezwa, wowe uhitamo niba ishuri ribona amanota yawe; ushobora gukuraho uburenganzira igihe icyo ari cyo.$t$,
    body_en = $t$Open Ishuri, enter the school code from your school, and send the request. A school owner approves it. After approval you choose whether the school can see your scores; you can withdraw that permission at any time.$t$,
    body_fr = $t$Ouvrez Ishuri, saisissez le code de votre école et envoyez la demande. Le propriétaire l'approuve. Après approbation, vous choisissez si l'école peut voir vos scores ; vous pouvez retirer cette autorisation à tout moment.$t$,
    updated_at = now()
where category = 'schools';

update public.faq_articles
set title_rw = $t$Ikizamini cy'igerageza ni iki?$t$,
    title_en = $t$What is the practice mock exam?$t$,
    title_fr = $t$Qu'est-ce que l'examen blanc ?$t$,
    body_rw = $t$Ibizamini by'igerageza ni imyitozo: ibibazo 20 mu minota 20, kandi 12 kuri 20 ni ipasi y'imyitozo. Ni imyitozo gusa, ntabwo ari ikizamini cyemewe n'igihugu. Ikizamini cyemewe gifungurwa ukoresheje Irembo.$t$,
    body_en = $t$The mocks are practice: 20 questions in 20 minutes, and 12 correct out of 20 is the pass mark used for practice feedback. They are rehearsal only and are not the official national exam. The official exam is booked separately through Irembo.$t$,
    body_fr = $t$Les examens blancs sont un entraînement : 20 questions en 20 minutes, et 12 bonnes réponses sur 20 est la note de réussite d'entraînement. Ce n'est qu'un entraînement, pas l'examen national officiel. L'examen officiel se réserve séparément via Irembo.$t$,
    updated_at = now()
where category = 'exams';

commit;
