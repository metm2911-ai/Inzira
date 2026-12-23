-- Phase 8: align the seeded Help/FAQ articles with the current product model
-- and positioning.
--
-- * School seats: approval gives a seat and starts visibility; there is no
--   separate consent toggle; leaving/removal ends visibility and rejoining
--   needs a new request + approval.
-- * Mock exams: Inzira practice only, not the official provisional-licence
--   exam, which is booked separately through Irembo.
-- * Terminology: "ibizamini by'imyitozo" (RW), driving theory / provisional
--   licence (EN/FR).

begin;

update public.faq_articles
set title_rw = $t$Inzira ikora nta internet?$t$,
    title_en = $t$Does Inzira work without internet?$t$,
    title_fr = $t$Inzira fonctionne-t-elle sans internet ?$t$,
    body_rw = $t$Yego. Inzira ikora nta internet: amasomo, ibibazo by'imyitozo, ibyapa n'ibizamini by'imyitozo ubona kubitswe kuri telefone. Ibiri mu ifatabuguzi bikururwa rimwe nyuma y'uko uburenganzira bwawe bwemezwa, hanyuma bikore nta internet kugeza igihe birangiye.$t$,
    body_en = $t$Yes. Inzira works offline: the lessons, practice questions, signs and mock exams you have access to are stored on the device. Paid content downloads once after your access is confirmed, then works offline until it expires.$t$,
    body_fr = $t$Oui. Inzira fonctionne hors ligne : les leçons, questions d'entraînement, panneaux et examens blancs auxquels vous avez accès sont stockés sur l'appareil. Le contenu payant se télécharge une fois après confirmation de votre accès, puis fonctionne hors ligne jusqu'à expiration.$t$,
    updated_at = now()
where category = 'learning';

update public.faq_articles
set title_rw = $t$Ninjira nte mu ishuri ryanjye?$t$,
    title_en = $t$How do I join my school?$t$,
    title_fr = $t$Comment rejoindre mon école ?$t$,
    body_rw = $t$Fungura Ishuri, andika kode y'ishuri yawe, hanyuma wohereze ubusabe. Nyir'ishuri agomba kwemera. Nyuma yo kwemezwa, umwanya wawe ukora kandi ishuri ribona izina ryawe, amanota y'ibizamini by'imyitozo, ingingo nkeya n'ibikorwa bya vuba guhera ku kwemezwa — ntabwo ribona telefone cyangwa imeyili yawe. Ushobora kuva ku mwanya igihe icyo ari cyo cyose; kuva ku mwanya bihagarika uguhuza, kandi kugaruka bisaba ubusabe bushya n'ikindi cyemezo. Iyo uruhushya rw'ishuri rwahagaritswe cyangwa rwarangiye, ishuri ntiribona amakuru y'abiga kugeza rukomeje.$t$,
    body_en = $t$Open My school, enter your school's code, and send the request. The school owner must approve it. After approval, your seat is active and the school can see your name, mock exam scores, weak topics and recent activity from approval onward — never your phone or email. You can leave the seat at any time; leaving ends visibility, and rejoining needs a new request and approval. If the school's licence is paused or expired, the school cannot see learner data until it is active again.$t$,
    body_fr = $t$Ouvrez Mon école, saisissez le code de votre école et envoyez la demande. Le propriétaire de l'école doit l'approuver. Après approbation, votre place est active et l'école voit votre nom, vos scores d'examens blancs, vos thèmes faibles et votre activité récente à partir de l'approbation — jamais votre téléphone ni votre e-mail. Vous pouvez quitter la place à tout moment ; le départ met fin à cette visibilité, et revenir exige une nouvelle demande et une nouvelle approbation. Si la licence de l'école est suspendue ou expirée, l'école ne voit aucune donnée d'apprenant jusqu'à sa réactivation.$t$,
    updated_at = now()
where category = 'schools';

update public.faq_articles
set title_rw = $t$Ikizamini cy'imyitozo ni iki?$t$,
    title_en = $t$What is the mock exam?$t$,
    title_fr = $t$Qu'est-ce que l'examen blanc ?$t$,
    body_rw = $t$Ikizamini cy'imyitozo ni ikigerageza cy'ibibazo 20 mu minota 20; amanota yo gutsinda ni 12/20. Ni ikigerageza cya Inzira gusa, ntabwo ari ikizamini cya provisoire gitangwa na Polisi. Ikizamini cya provisoire gifungurwa kuri Irembo; Inzira igufasha kwiga amategeko n'ibyapa no kwimenyereza mbere y'ikizamini.$t$,
    body_en = $t$A mock exam is a practice paper: 20 questions in 20 minutes, with a pass mark of 12/20. It is an Inzira practice exam only, not the official driving theory exam for a provisional licence. The official exam is booked separately through Irembo; Inzira helps you study road rules and signs and practise before you sit it.$t$,
    body_fr = $t$L'examen blanc est un entraînement : 20 questions en 20 minutes, avec une note de passage de 12/20. C'est un examen d'entraînement Inzira uniquement, pas l'examen officiel théorique du permis de conduire provisoire. L'examen officiel se réserve séparément via Irembo ; Inzira vous aide à étudier le code et les panneaux et à vous entraîner avant de le passer.$t$,
    updated_at = now()
where category = 'exams';

commit;

select category, status, left(title_en, 48) as title_en, updated_at
from public.faq_articles
order by sort;
