/* =============================================================
   DMTO — Script commun à toutes les pages
   Sans GSAP/Lenis (CDN indisponible) ou avec « réduire les animations »,
   tout le contenu reste visible et fonctionnel.
   ============================================================= */
(() => {
    'use strict';

    /* ===================== CONFIGURATION ===================== */
    const CONFIG = {
        whatsappNumber: '33674772487', // +33 6 74 77 24 87 (numéro de l'entreprise)
        // Envoi des formulaires (gratuit, fonctionne sur Vercel) :
        // 1) les fichiers partent dans votre Google Drive via votre Google Apps Script (lien « /exec »)
        // 2) le message + les liens Drive des fichiers partent par e-mail via Web3Forms
        // Mode test : ajoutez ?test à l'adresse (ex. /contact.html?test) → objet de l'e-mail en [TEST]
        driveUploadUrl: 'https://script.google.com/macros/s/AKfycbzq2Qwjaqr76S82Z87bl91oZmkCvsJeuVmBxG1KMo-ZyeXrLZTxMlF9_zBtYi2JdRFJ/exec',
        web3forms: {
            'contact-form': { key: '8b762afa-5e8f-4f3e-84ff-778907733b36', form: 'contact', subject: '[Site DMTO] Nouvelle demande de contact' },
            'career-form': { key: '8b762afa-5e8f-4f3e-84ff-778907733b36', form: 'candidature', subject: '[Site DMTO] Nouvelle candidature' }
        },
        maxFileKB: 28 * 1024, // limite des pièces jointes : 28 Mo
        acceptedExt: ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'doc', 'docx'],
        // Horaires d'ouverture (heure de Paris) : jour 1 = lundi … 7 = dimanche
        hours: {
            1: [
                [9, 12],
                [13, 16]
            ],
            2: [
                [9, 12],
                [13, 16]
            ],
            3: [
                [9, 12],
                [13, 16]
            ],
            4: [
                [9, 12],
                [13, 16]
            ],
            5: [
                [9, 12],
                [13, 16]
            ]
        },
        introKey: 'dmto-intro'
    };

    /* Offres d'emploi : ajoutez un objet par poste ; la page Carrière s'adapte toute seule.
       Format : { titre, categorie, resume, contrat, lieu, dateLimite } */
    const OFFERS = [];

    /* ===================== TEXTES DU SCRIPT (FR / EN) ===================== */
    const TEST_MODE = new URLSearchParams(location.search).has('test');
    const LANG = (document.documentElement.lang || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
    const T = {
        fr: {
            waDefault: 'Bonjour DMTO, je souhaiterais des informations sur vos services.',
            waIntro: 'Bonjour DMTO,',
            open: 'Ouvert en ce moment',
            closed: 'Fermé en ce moment',
            menuOpen: 'Ouvrir le menu',
            menuClose: 'Fermer le menu',
            offers: n => `${n} offre${n > 1 ? 's' : ''} ouverte${n > 1 ? 's' : ''}`,
            offersNone: 'Candidatures spontanées ouvertes toute l\'année',
            apply: 'Postuler',
            contract: 'Contrat',
            place: 'Lieu',
            deadline: 'Date limite',
            kb: 'Ko',
            mb: 'Mo',
            badFormatTitle: 'Format non pris en charge',
            badFormat: n => `« ${n} » n'est pas accepté. Formats possibles : PDF, JPG, PNG, WEBP ou Word.`,
            tooBigTitle: 'Fichier trop volumineux',
            tooBig: (n, s, m) => `« ${n} » pèse ${s}. La limite est de ${m}.`,
            required: 'Ce champ est obligatoire.',
            invalid: 'Format invalide.',
            fillRequired: 'Merci de compléter les champs obligatoires.',
            attachments: 'Pièce(s) jointe(s)',
            shared: 'Merci ! Votre demande et vos documents ont été partagés.',
            shareCancel: 'Partage annulé.',
            waWithFile: "WhatsApp s'ouvre avec votre message : ajoutez votre document avec le trombone, puis envoyez.",
            waReady: "WhatsApp s'ouvre avec votre message pré-rempli : il ne reste qu'à appuyer sur Envoyer.",
            sending: 'Envoi en cours…',
            uploading: p => `Envoi du fichier… ${p} %`,
            finishing: 'Finalisation…',
            okTitle: 'Message envoyé !',
            okText: 'Merci, nous avons bien reçu votre demande. Nous revenons vers vous très vite.',
            okTextCareer: 'Merci, nous avons bien reçu votre candidature. Nous revenons vers vous très vite.',
            okAgain: 'Envoyer une autre demande',
            failTitle: "L'envoi n'a pas abouti",
            failText: 'Un problème est survenu de notre côté. Vos informations sont conservées : réessayez, ou envoyez-les par WhatsApp.',
            failFile: "Votre fichier n'a pas pu être transféré. Réessayez, ou envoyez votre demande par WhatsApp.",
            retry: 'Réessayer',
            viaWa: 'Envoyer par WhatsApp',
            back: 'Modifier ma demande',
            offTitle: 'Pas de connexion internet',
            offText: "Vos informations sont conservées. L'envoi repartira tout seul dès que la connexion reviendra.",
            offWaiting: 'En attente du réseau…',
            offBanner: 'Vous êtes hors ligne',
            onBanner: 'Connexion rétablie'
        },
        en: {
            waDefault: 'Hello DMTO, I would like some information about your services.',
            waIntro: 'Hello DMTO,',
            open: 'Open now',
            closed: 'Closed now',
            menuOpen: 'Open menu',
            menuClose: 'Close menu',
            offers: n => `${n} open position${n > 1 ? 's' : ''}`,
            offersNone: 'Open applications welcome all year round',
            apply: 'Apply',
            contract: 'Contract',
            place: 'Location',
            deadline: 'Deadline',
            kb: 'KB',
            mb: 'MB',
            badFormatTitle: 'Unsupported format',
            badFormat: n => `"${n}" is not accepted. Allowed formats: PDF, JPG, PNG, WEBP or Word.`,
            tooBigTitle: 'File too large',
            tooBig: (n, s, m) => `"${n}" is ${s}. The limit is ${m}.`,
            required: 'This field is required.',
            invalid: 'Invalid format.',
            fillRequired: 'Please fill in the required fields.',
            attachments: 'Attachment(s)',
            shared: 'Thank you! Your request and documents have been shared.',
            shareCancel: 'Sharing cancelled.',
            waWithFile: 'WhatsApp opens with your message: add your document with the paperclip, then send.',
            waReady: 'WhatsApp opens with your pre-filled message: just tap Send.',
            sending: 'Sending…',
            uploading: p => `Uploading file… ${p}%`,
            finishing: 'Finishing…',
            okTitle: 'Message sent!',
            okText: 'Thank you, we have received your request. We will get back to you very soon.',
            okTextCareer: 'Thank you, we have received your application. We will get back to you very soon.',
            okAgain: 'Send another request',
            failTitle: 'Sending failed',
            failText: 'Something went wrong on our side. Your details are kept: try again, or send them via WhatsApp.',
            failFile: 'Your file could not be uploaded. Try again, or send your request via WhatsApp.',
            retry: 'Try again',
            viaWa: 'Send via WhatsApp',
            back: 'Edit my request',
            offTitle: 'No internet connection',
            offText: 'Your details are kept. Sending will resume automatically as soon as you are back online.',
            offWaiting: 'Waiting for network…',
            offBanner: 'You are offline',
            onBanner: 'Back online'
        }
    }[LANG];

    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
    const root = document.documentElement;
    const page = document.body.dataset.page || '';
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    const desktopMQ = window.matchMedia('(min-width: 64rem)');
    let lenis = null;

    /* ===================== ÉLÉMENTS COMMUNS ===================== */
    $$('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });

    const waUrl = text => `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
    $$('[data-whatsapp]').forEach(a => {
        a.href = waUrl(a.dataset.waText || T.waDefault);
        a.target = '_blank';
        a.rel = 'noopener';
    });
    const wa = $('.wa');
    if (wa && !prefersReduced) {
        setTimeout(() => wa.classList.add('is-hinting'), 9000);
        setTimeout(() => wa.classList.remove('is-hinting'), 14000);
    }

    const header = $('#site-header');

    /* ===================== NAVIGATION ===================== */
    // Page en cours : se distingue des autres liens (bleu + fond bleu pâle)
    $$('[data-nav]').forEach(el => {
        if (el.dataset.nav === page) { el.classList.add('is-current'); if (el.tagName === 'A') el.setAttribute('aria-current', 'page'); }
    });

    const burger = $('#burger');
    const nav = $('#primary-nav');
    // Le titre (« Carrière »…) mène en haut de sa page ; le chevron ouvre le sous-menu
    const subToggles = $$('.nav__toggle');
    // Mobile / tablette : hauteur du sous-menu animée en douceur (accordéon)
    function animateSub(li, open) {
        const ul = li.querySelector('.subnav');
        li.classList.toggle('is-open', open);
        if (desktopMQ.matches || prefersReduced) { ul.style.height = ''; return; }
        const full = ul.scrollHeight;
        ul.style.height = open ? '0px' : `${full}px`;
        ul.offsetHeight; // force le recalcul avant de lancer la transition
        ul.style.height = open ? `${full}px` : '0px';
        const done = e => {
            if (e.propertyName !== 'height') return;
            if (open) ul.style.height = 'auto';
            ul.removeEventListener('transitionend', done);
        };
        ul.addEventListener('transitionend', done);
    }
    const closeSubs = except => subToggles.forEach(btn => {
        if (btn === except || btn.getAttribute('aria-expanded') !== 'true') return;
        btn.setAttribute('aria-expanded', 'false');
        animateSub(btn.closest('.has-sub'), false);
    });
    subToggles.forEach(btn => btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        closeSubs(btn);
        btn.setAttribute('aria-expanded', String(open));
        animateSub(btn.closest('.has-sub'), open);
    }));
    // Ordre d'apparition en cascade des éléments du menu mobile
    $$('.nav__list > li, .nav__actions > *, .nav__foot', nav).forEach((el, i) => el.style.setProperty('--i', String(i)));
    $$('.subnav', nav).forEach(ul => $$(':scope > li', ul).forEach((li, i) => li.style.setProperty('--i', String(i))));

    function setNav(open, moveFocus = true) {
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? T.menuClose : T.menuOpen);
        nav.classList.toggle('is-open', open);
        header.classList.toggle('is-open', open);
        root.classList.toggle('nav-open', open);
        if (lenis) {
            if (open) lenis.stop();
            else lenis.start();
        }
        if (!open) closeSubs();
        if (open && moveFocus) { const first = nav.querySelector('a, button'); if (first) first.focus(); }
    }
    const isNavOpen = () => burger.getAttribute('aria-expanded') === 'true';
    burger.addEventListener('click', () => setNav(!isNavOpen()));

    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape') return;
        const openSub = subToggles.find(b => b.getAttribute('aria-expanded') === 'true');
        if (openSub) {
            closeSubs();
            openSub.focus();
            return;
        }
        if (isNavOpen()) {
            setNav(false);
            burger.focus();
            return;
        }
        // Desktop : Échap referme le menu ouvert au survol/clavier, le focus revient sur son bouton
        const li = document.activeElement && document.activeElement.closest('.has-sub');
        if (li) {
            li.classList.add('is-dismissed');
            li.querySelector('.nav__toggle').focus();
        }
    });
    $$('.has-sub').forEach(li => {
        const reset = () => li.classList.remove('is-dismissed');
        li.addEventListener('mouseleave', reset);
        li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) reset(); });
    });
    nav.addEventListener('click', e => { if (e.target.closest('a') && !desktopMQ.matches) setNav(false, false); });
    document.addEventListener('click', e => {
        if (!header.contains(e.target)) { closeSubs(); if (isNavOpen()) setNav(false, false); }
    });
    desktopMQ.addEventListener('change', e => {
        if (e.matches) {
            setNav(false, false);
            setHeaderHidden(false);
        }
        $$('.subnav', nav).forEach(ul => { ul.style.height = ''; });
    });

    /* Header : ombre, barre de progression, masquage en descendant (mobile / tablette) */
    const progress = $('.scroll-progress');
    let lastY = window.scrollY,
        headerLock = 0;

    function setHeaderHidden(hidden) {
        header.classList.toggle('is-hidden', hidden);
        root.classList.toggle('header-hidden', hidden);
    }

    function onScroll() {
        const y = window.scrollY;
        header.classList.toggle('is-scrolled', y > 24);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
        if (!desktopMQ.matches && !isNavOpen() && Date.now() > headerLock) {
            if (y > 160 && y > lastY + 6) setHeaderHidden(true);
            else if (y < lastY - 6 || y <= 160) setHeaderHidden(false);
        }
        lastY = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Effet d'onde au toucher / au clic sur les boutons et liens du menu */
    document.addEventListener('pointerdown', e => {
        if (prefersReduced) return;
        const el = e.target.closest('.nav__link, .nav__toggle, .subnav__link, .btn, .burger, .solnav a');
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = Math.max(r.width, r.height) * 2;
        const dot = document.createElement('span');
        dot.className = 'ripple';
        dot.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
        el.append(dot);
        dot.addEventListener('animationend', () => dot.remove());
    });

    /* Accueil : la discussion WhatsApp démarre quand la tuile est visible */
    const phoneTile = $('.tile--phone');
    if (phoneTile && 'IntersectionObserver' in window) {
        const pio = new IntersectionObserver(en => en.forEach(x => {
            if (x.isIntersecting) {
                phoneTile.classList.add('is-inview');
                pio.disconnect();
            }
        }), { threshold: 0.35 });
        pio.observe(phoneTile);
    } else if (phoneTile) phoneTile.classList.add('is-inview');

    /* ===================== CHANGEMENT DE LANGUE ===================== */
    // Le curseur glisse vers l'autre langue, puis on ouvre la même page traduite (même section)
    $$('[data-lang-switch]').forEach(a => a.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        const dest = a.getAttribute('href') + location.hash;
        a.classList.add('is-switching');
        document.body.classList.add('is-leaving');
        setTimeout(() => { location.href = dest; }, prefersReduced ? 0 : 380);
    }));
    window.addEventListener('pageshow', () => {
        document.body.classList.remove('is-leaving');
        $$('.is-switching').forEach(x => x.classList.remove('is-switching'));
    });

    /* ===================== ANCRAGES PRÉCIS ===================== */
    // Décalage = header fixe (+ barre des solutions si présente)
    const anchorOffset = () => header.offsetHeight + (($('.solnav') || {}).offsetHeight || 0) + 8;

    function scrollToTarget(target, smooth = true) {
        headerLock = Date.now() + 1600;
        setHeaderHidden(false);
        const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - anchorOffset());
        if (lenis) lenis.scrollTo(y, { immediate: !smooth, duration: 1.2 });
        else window.scrollTo({ top: y, behavior: smooth && !prefersReduced ? 'smooth' : 'auto' });
    }
    // Lien vers une section de la page en cours (menu déroulant compris) : glissement sans rechargement
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href]');
        if (!a || a.target === '_blank' || e.defaultPrevented) return;
        const url = new URL(a.getAttribute('href'), location.href);
        if (url.pathname !== location.pathname || url.hash.length < 2) return;
        const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
        if (!target) return;
        e.preventDefault();
        scrollToTarget(target);
        history.pushState(null, '', url.hash);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
    });
    // Arrivée depuis une autre page avec #section : on recale précisément une fois la page chargée
    if (location.hash.length > 1) {
        const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (target) {
            const settle = () => scrollToTarget(target, false);
            window.addEventListener('load', () => {
                settle();
                setTimeout(settle, 350);
            });
        }
    }

    /* Bouton « haut de page » */
    $$('[data-to-top]').forEach(btn => btn.addEventListener('click', () => {
        if (lenis) lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
        const skip = $('.skip-link');
        if (skip) skip.focus({ preventScroll: true });
    }));

    /* ===================== HORAIRES : OUVERT / FERMÉ ===================== */
    function parisNow() {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
        const get = t => (parts.find(p => p.type === t) || {}).value;
        const days = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };
        return { day: days[get('weekday')], hour: parseInt(get('hour'), 10) + parseInt(get('minute'), 10) / 60 };
    }
    try {
        const now = parisNow();
        const slots = CONFIG.hours[now.day] || [];
        const open = slots.some(([a, b]) => now.hour >= a && now.hour < b);
        $$('[data-open-status]').forEach(el => {
            el.classList.add(open ? 'is-open' : 'is-closed');
            el.textContent = open ? T.open : T.closed;
        });
        $$(`.hours tr[data-day="${now.day}"], .week li[data-day="${now.day}"]`).forEach(el => el.classList.add('is-today'));
    } catch (e) { /* Intl indisponible : le badge reste neutre */ }

    /* ===================== ACCUEIL : IMAGE QUI SUIT LE BLOC LU ===================== */
    const frames = $$('.story__frame');
    const storySteps = $$('.story__step');
    if (frames.length && 'IntersectionObserver' in window) {
        const label = $('[data-story-label]');
        const bar = $('[data-story-bar]');
        const show = i => {
            frames.forEach((f, k) => f.classList.toggle('is-active', k === i));
            if (label) label.textContent = `0${i + 1} / 0${storySteps.length} · ${storySteps[i].dataset.stepLabel}`;
            if (bar) bar.style.width = `${((i + 1) / storySteps.length) * 100}%`;
        };
        const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) show(Number(x.target.dataset.step)); }), { rootMargin: '-50% 0px -50% 0px' });
        storySteps.forEach(s => io.observe(s));
    }

    /* ===================== SOLUTIONS : PASTILLE ACTIVE ===================== */
    const solLinks = $$('.solnav a');
    if (solLinks.length && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(en => en.forEach(x => {
            if (!x.isIntersecting) return;
            solLinks.forEach(a => {
                const on = a.getAttribute('href') === `#${x.target.id}`;
                a.classList.toggle('is-current', on);
                if (on) {
                    a.setAttribute('aria-current', 'true');
                    const sc = a.closest('.solnav__scroll');
                    if (sc) sc.scrollTo({ left: a.offsetLeft - sc.clientWidth / 2 + a.offsetWidth / 2, behavior: prefersReduced ? 'auto' : 'smooth' });
                } else a.removeAttribute('aria-current');
            });
        }), { rootMargin: '-45% 0px -50% 0px' });
        solLinks.forEach(a => { const t = document.querySelector(a.getAttribute('href')); if (t) io.observe(t); });
    }

    /* ===================== CARRIÈRE : OFFRES ===================== */
    const offersBox = $('#offers-list');
    if (offersBox) {
        const countEls = $$('[data-offers-count]');
        countEls.forEach(el => { el.textContent = OFFERS.length ? T.offers(OFFERS.length) : T.offersNone; });
        if (OFFERS.length) {
            offersBox.innerHTML = '';
            const list = document.createElement('div');
            list.className = 'offers';
            OFFERS.forEach((o, i) => {
                const card = document.createElement('article');
                card.className = 'offer';
                const rows = [
                    [T.contract, o.contrat],
                    [T.place, o.lieu],
                    [T.deadline, o.dateLimite]
                ].filter(r => r[1]);
                card.innerHTML = `<div class="story__top"><span class="num-outline" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><p class="tag"></p></div><h3></h3><p></p><dl>${rows.map(() => '<div><dt></dt><dd></dd></div>').join('')}</dl><a class="btn btn--primary" href="#candidature">${T.apply}</a>`;
                card.querySelector('.tag').textContent = o.categorie || '';
                card.querySelector('h3').textContent = o.titre;
                card.querySelector('h3 + p').textContent = o.resume || '';
                $$('dl div', card).forEach((d, k) => {
                    d.querySelector('dt').textContent = rows[k][0];
                    d.querySelector('dd').textContent = rows[k][1];
                });
                card.querySelector('a').addEventListener('click', () => {
                    const sel = $('#c-poste');
                    if (sel) {
                        if (![...sel.options].some(op => op.value === o.titre)) sel.add(new Option(o.titre, o.titre));
                        sel.value = o.titre;
                        sel.dispatchEvent(new Event('change'));
                    }
                });
                list.append(card);
            });
            offersBox.append(list);
        }
    }

    /* ===================== CONTACT : SERVICE PRÉSÉLECTIONNÉ (?service=…) ===================== */
    const serviceParam = new URLSearchParams(location.search).get('service');
    if (serviceParam) {
        const opt = $(`select[name="service"] option[data-key="${CSS.escape(serviceParam)}"]`);
        if (opt) opt.selected = true;
    }

    /* ===================== TÉLÉVERSEMENT + POP-UP DE LIMITE ===================== */
    const modal = $('#file-modal');
    const maxBytes = CONFIG.maxFileKB * 1024;
    const fmtSize = b => b < 1048576 ? `${Math.max(1, Math.round(b / 1024))} ${T.kb}` : `${(b / 1048576).toFixed(1).replace('.0', '').replace('.', LANG === 'fr' ? ',' : '.')} ${T.mb}`;
    $$('[data-max-label]').forEach(el => { el.textContent = fmtSize(maxBytes); });
    let retryInput = null;

    function openModal(title, text, input) {
        retryInput = input;
        $('#file-modal-title').textContent = title;
        $('#file-modal-text').textContent = text;
        if (typeof modal.showModal === 'function') { modal.showModal(); if (lenis) lenis.stop(); } else window.alert(`${title}\n${text}`);
    }
    if (modal) {
        modal.addEventListener('close', () => { if (lenis) lenis.start(); });
        modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
        $('#file-modal-close').addEventListener('click', () => modal.close());
        $('#file-modal-retry').addEventListener('click', () => { modal.close(); if (retryInput) retryInput.click(); });
    }

    $$('[data-upload]').forEach(box => {
        const input = $('input[type="file"]', box);
        const zone = $('.dropzone', box);
        const chip = $('.file-chip', box);
        const clear = () => {
            input.value = '';
            chip.hidden = true;
            input.dispatchEvent(new Event('filecleared', { bubbles: true }));
        };
        $('.file-chip__remove', box).addEventListener('click', () => {
            clear();
            input.focus();
        });
        input.addEventListener('change', () => {
            const file = input.files && input.files[0];
            if (!file) { chip.hidden = true; return; }
            const ext = (file.name.split('.').pop() || '').toLowerCase();
            if (!CONFIG.acceptedExt.includes(ext)) {
                clear();
                openModal(T.badFormatTitle, T.badFormat(file.name), input);
                return;
            }
            if (file.size > maxBytes) {
                clear();
                openModal(T.tooBigTitle, T.tooBig(file.name, fmtSize(file.size), fmtSize(maxBytes)), input);
                return;
            }
            $('.file-chip__name', box).textContent = file.name;
            $('.file-chip__size', box).textContent = fmtSize(file.size);
            chip.hidden = false;
            // petite animation : le fichier « se pose » dans la zone
            chip.classList.remove('is-in');
            void chip.offsetWidth;
            chip.classList.add('is-in');
            zone.classList.remove('is-dropped');
            void zone.offsetWidth;
            zone.classList.add('is-dropped');
        });
        ['dragenter', 'dragover'].forEach(t => zone.addEventListener(t, () => zone.classList.add('is-dragover')));
        ['dragleave', 'drop'].forEach(t => zone.addEventListener(t, () => zone.classList.remove('is-dragover')));
    });

    /* ===================== FORMULAIRES PREMIUM → WHATSAPP ===================== */
    $$('form[data-wa-form]').forEach(form => {
        const status = $('.form__status', form);
        const progress = $('.form__progress span', form);
        const required = $$('[required]', form);

        // Validation en direct (coche verte / bordure rouge) et barre de progression
        const fieldState = el => {
            const wrap = el.closest('.fl');
            if (!wrap) return;
            const filled = el.type === 'checkbox' ? el.checked : String(el.value).trim() !== '';
            wrap.classList.toggle('is-valid', filled && el.checkValidity());
            wrap.classList.toggle('is-invalid', el.dataset.touched === '1' && !el.checkValidity());
            const err = $('.fl__error', wrap);
            if (err) err.textContent = el.dataset.touched === '1' && !el.checkValidity() ? (el.validity.valueMissing ? T.required : T.invalid) : '';
        };
        const updateProgress = () => {
            if (!progress || !required.length) return;
            const ok = required.filter(el => (el.type === 'checkbox' ? el.checked : el.checkValidity())).length;
            progress.style.width = `${(ok / required.length) * 100}%`;
        };
        $$('input, select, textarea', form).forEach(el => {
            el.addEventListener('blur', () => {
                el.dataset.touched = '1';
                fieldState(el);
            });
            el.addEventListener('input', () => {
                fieldState(el);
                updateProgress();
            });
            el.addEventListener('change', () => {
                fieldState(el);
                updateProgress();
            });
            fieldState(el);
        });
        updateProgress();

        form.addEventListener('submit', async e => {
            e.preventDefault();
            status.classList.remove('is-error');
            if (!form.checkValidity()) {
                $$('input, select, textarea', form).forEach(el => {
                    el.dataset.touched = '1';
                    fieldState(el);
                });
                const first = $(':invalid', form);
                if (first) first.focus();
                status.classList.add('is-error');
                status.textContent = T.fillRequired;
                return;
            }
            send();
        });

        /* ---------- Envoi : Google Drive (fichiers) + Web3Forms (e-mail) ---------- */
        const cfg = CONFIG.web3forms[form.id] || CONFIG.web3forms['contact-form'];
        const isCareer = cfg.form === 'candidature';
        const submitBtn = $('.form__submit', form);
        const submitHTML = submitBtn.innerHTML;
        let busy = false;
        let waitingNetwork = false;

        // Honeypot anti-robots (Web3Forms ignore les envois où cette case est cochée)
        const hp = document.createElement('input');
        hp.type = 'checkbox';
        hp.name = 'botcheck';
        hp.tabIndex = -1;
        hp.autocomplete = 'off';
        hp.className = 'sr-only';
        hp.setAttribute('aria-hidden', 'true');
        form.append(hp);

        // Bandeau hors ligne / connexion rétablie
        const net = document.createElement('div');
        net.className = 'net-pill';
        net.setAttribute('role', 'status');
        net.innerHTML = '<span class="net-pill__dot" aria-hidden="true"></span><span class="net-pill__txt"></span>';
        $('.form__head', form).after(net);
        const showNet = online => {
            $('.net-pill__txt', net).textContent = online ? T.onBanner : T.offBanner;
            net.classList.toggle('is-online', online);
            net.classList.add('is-shown');
            clearTimeout(net._t);
            if (online) net._t = setTimeout(() => net.classList.remove('is-shown'), 2600);
        };
        if (!navigator.onLine) showNet(false);
        window.addEventListener('offline', () => showNet(false));
        window.addEventListener('online', () => {
            showNet(true);
            if (waitingNetwork) { waitingNetwork = false; send(); }
        });

        // Carte de résultat (succès / échec / hors ligne) posée sur le formulaire
        const card = document.createElement('div');
        card.className = 'send-card';
        card.hidden = true;
        card.setAttribute('role', 'alert');
        card.innerHTML = `
            <div class="send-card__ico" aria-hidden="true">
                <svg viewBox="0 0 52 52"><circle class="send-card__ring" cx="26" cy="26" r="23"/><path class="send-card__mark send-card__mark--ok" d="M15 27 l8 8 l15 -17"/><path class="send-card__mark send-card__mark--fail" d="M18 18 L34 34 M34 18 L18 34"/><g class="send-card__mark send-card__mark--off"><path d="M13 22 a19 19 0 0 1 26 0"/><path d="M18 28 a11 11 0 0 1 16 0"/><circle cx="26" cy="34.5" r="1.8"/><path d="M14 14 L38 40"/></g></svg>
            </div>
            <h3 class="send-card__title" tabindex="-1"></h3>
            <p class="send-card__text"></p>
            <p class="send-card__detail"></p>
            <div class="send-card__actions"></div>`;
        form.append(card);

        const btn = (label, cls, onClick) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = `btn ${cls}`;
            b.textContent = label;
            b.addEventListener('click', onClick);
            return b;
        };
        const hideCard = () => {
            card.classList.remove('is-shown');
            form.classList.remove('has-card');
            clearTimeout(card._t);
            card._t = setTimeout(() => { card.hidden = true; }, 250);
        };
        const showCard = (state, title, text, actions, detail) => {
            card.dataset.state = state;
            $('.send-card__title', card).textContent = title;
            $('.send-card__text', card).textContent = text;
            $('.send-card__detail', card).textContent = TEST_MODE && detail ? `[TEST] ${detail}` : '';
            const box = $('.send-card__actions', card);
            box.innerHTML = '';
            actions.forEach(a => box.append(a));
            clearTimeout(card._t);
            card.hidden = false;
            void card.offsetWidth;
            form.classList.add('has-card');
            card.classList.add('is-shown');
            if (state === 'fail') {
                form.classList.remove('is-shake');
                void form.offsetWidth;
                form.classList.add('is-shake');
            }
            setTimeout(() => {
                $('.send-card__title', card).focus({ preventScroll: true });
                // si l'icône n'est pas à l'écran (formulaire long sur mobile), on la ramène au centre
                const ico = $('.send-card__ico', card);
                const r = ico.getBoundingClientRect();
                if (r.top < 70 || r.bottom > window.innerHeight - 20) {
                    if (lenis) lenis.scrollTo(ico, { offset: -window.innerHeight / 3 });
                    else ico.scrollIntoView({ block: 'center', behavior: prefersReduced ? 'auto' : 'smooth' });
                }
            }, 60);
        };

        // État « envoi en cours » : bouton + barre de progression sur le fichier
        const chips = $$('.file-chip', form);
        const setBusy = on => {
            busy = on;
            form.classList.toggle('is-sending', on);
            submitBtn.disabled = on;
            submitBtn.setAttribute('aria-busy', String(on));
            $$('input, select, textarea, .file-chip__remove', form).forEach(el => { if (el !== hp) el.disabled = on; });
            if (on) {
                submitBtn.innerHTML = '<span class="btn-spin" aria-hidden="true"></span><span class="btn-label"></span>';
                chips.forEach(c => {
                    if (c.hidden || $('.file-chip__bar', c)) return;
                    c.insertAdjacentHTML('beforeend', '<span class="file-chip__bar" aria-hidden="true"><span></span></span>');
                });
            } else {
                submitBtn.innerHTML = submitHTML;
                chips.forEach(c => { c.classList.remove('is-uploading', 'is-done'); const b = $('.file-chip__bar', c); if (b) b.remove(); });
            }
        };
        const setLabel = txt => { const l = $('.btn-label', submitBtn); if (l) l.textContent = txt; status.textContent = txt; };
        const setFileProgress = p => {
            chips.forEach(c => {
                if (c.hidden) return;
                c.classList.add('is-uploading');
                const bar = $('.file-chip__bar span', c);
                if (bar) bar.style.transform = `scaleX(${p})`;
                if (p >= 1) c.classList.add('is-done');
            });
            setLabel(p >= 1 ? T.finishing : T.uploading(Math.round(p * 100)));
        };

        const toBase64 = file => new Promise((resolve, reject) => {
            const r = new FileReader();
            r.onload = () => resolve(String(r.result).split(',')[1]);
            r.onerror = reject;
            r.readAsDataURL(file);
        });
        const clean = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

        // Fichiers → Google Drive. Requête « simple » (corps texte, sans écouteur de progression) :
        // le navigateur n'envoie pas de pré-requête CORS, qu'Apps Script ne sait pas traiter.
        async function uploadToDrive(files, meta) {
            let body;
            try {
                setFileProgress(0.03);
                const encoded = [];
                for (const [i, f] of files.entries()) {
                    encoded.push({ name: f.name, type: f.type, data: await toBase64(f) });
                    setFileProgress(0.03 + (0.32 * (i + 1)) / files.length);
                }
                body = JSON.stringify({...meta, files: encoded });
            } catch (_) {
                return { ok: false, error: 'file', detail: 'Drive : lecture du fichier impossible dans le navigateur' };
            }
            // progression estimée pendant que Google reçoit le fichier
            let p = 0.35;
            const timer = setInterval(() => setFileProgress(p += (0.94 - p) * 0.06), 350);
            const ctrl = new AbortController();
            const kill = setTimeout(() => ctrl.abort(), 180000);
            try {
                const r = await fetch(CONFIG.driveUploadUrl, { method: 'POST', body, redirect: 'follow', signal: ctrl.signal });
                const text = await r.text();
                let res = {};
                try { res = JSON.parse(text); } catch (_) {}
                if (res.success) { setFileProgress(1); return { ok: true, files: res.files || [], folder: res.folder }; }
                return { ok: false, error: 'file', detail: `Drive ${r.status} : ${clean(res.message || text)}` };
            } catch (e) {
                return { ok: false, error: 'network', detail: `Drive : pas de réponse (${e && e.name === 'AbortError' ? 'délai dépassé' : (e && e.message)})` };
            } finally {
                clearInterval(timer);
                clearTimeout(kill);
            }
        }

        // Texte + liens Drive → e-mail via Web3Forms
        async function sendMail(driveFiles, folder) {
            const data = new FormData();
            data.append('access_key', cfg.key);
            // Objet de l’e-mail reçu : on ajoute le nom et le service (ex. « … – Marie Dupont · Raccordement FTTH »)
            const pick = (sel) => { const el = $(sel, form); if (!el) return ''; return (el.tagName === 'SELECT' ? (el.selectedOptions[0] || {}).textContent || '' : el.value || '').trim(); };
            const fullName = [pick('[name="prenom"]'), pick('[name="nom"]')].filter(Boolean).join(' ');
            const what = $('select', form) && $('select', form).value ? pick('select') : '';
            const who = [fullName, what].filter(Boolean).join(' · ');
            data.append('subject', (TEST_MODE ? '[TEST] ' : '') + cfg.subject + (who ? ` – ${who}` : ''));
            data.append('from_name', 'Site DMTO');
            data.append('botcheck', hp.checked ? 'on' : '');
            const email = $('input[type="email"]', form);
            if (email && email.value.trim()) data.append('email', email.value.trim());
            $$('[data-label]', form).forEach(el => {
                if (el.type === 'file' || el.type === 'checkbox') return;
                const v = String(el.value || '').trim();
                if (v) data.append(el.dataset.label, v);
            });
            data.append(LANG === 'fr' ? 'Langue' : 'Language', LANG.toUpperCase());
            if (driveFiles.length) data.append(T.attachments, driveFiles.map(f => `${f.name} : ${f.url}`).join('\n'));
            if (folder) data.append(LANG === 'fr' ? 'Dossier Drive' : 'Drive folder', folder);
            const ctrl = new AbortController();
            const kill = setTimeout(() => ctrl.abort(), 30000);
            try {
                const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: ctrl.signal });
                let res = {};
                try { res = await r.json(); } catch (_) {}
                if (r.ok && res.success !== false) return { ok: true };
                return { ok: false, error: 'server', detail: `Web3Forms ${r.status} : ${clean(res.message)}` };
            } catch (e) {
                return { ok: false, error: 'network', detail: `Web3Forms : pas de réponse (${e && e.message})` };
            } finally {
                clearTimeout(kill);
            }
        }

        // Solution de repli : la même demande, pré-remplie dans WhatsApp
        async function sendViaWhatsApp() {
            const lines = [form.dataset.waIntro || T.waIntro, ''];
            $$('[data-label]', form).forEach(el => {
                if (el.type === 'file' || el.type === 'checkbox') return;
                const v = String(el.value || '').trim();
                if (v) lines.push(el.tagName === 'TEXTAREA' ? `\n${v}` : `${el.dataset.label} : ${v}`);
            });
            const files = $$('input[type="file"]', form).map(i => i.files && i.files[0]).filter(Boolean);
            if (files.length) lines.push('', `${T.attachments}${LANG === 'fr' ? ' ' : ''}: ${files.map(f => f.name).join(', ')}`);
            const text = lines.join('\n');
            if (files.length && navigator.canShare && navigator.canShare({ files })) {
                try {
                    await navigator.share({ files, text });
                    hideCard();
                    status.textContent = T.shared;
                    return;
                } catch (err) { if (err && err.name === 'AbortError') return; }
            }
            window.open(waUrl(text), '_blank', 'noopener');
            hideCard();
            status.textContent = files.length ? T.waWithFile : T.waReady;
        }

        const resetForm = () => {
            form.reset();
            $$('[data-upload]', form).forEach(box => {
                const input = $('input[type="file"]', box);
                input.value = '';
                $('.file-chip', box).hidden = true;
            });
            $$('input, select, textarea', form).forEach(el => { delete el.dataset.touched; fieldState(el); });
            updateProgress();
            status.textContent = '';
        };

        const showOffline = detail => {
            waitingNetwork = true;
            showCard('off', T.offTitle, T.offText, [
                btn(T.retry, 'btn--dark', () => { if (navigator.onLine) { waitingNetwork = false; send(); } }),
                btn(T.back, 'btn--outline', () => { waitingNetwork = false; hideCard(); })
            ], detail);
            const t = $('.send-card__text', card);
            t.insertAdjacentHTML('afterend', `<p class="send-card__wait"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span> ${T.offWaiting}</p>`);
        };

        async function send() {
            if (busy) return;
            $$('.send-card__wait', card).forEach(n => n.remove());
            if (!navigator.onLine) { showOffline('navigator.onLine = false'); return; }
            hideCard();
            setBusy(true);
            setLabel(T.sending);
            const files = $$('input[type="file"]', form).map(i => i.files && i.files[0]).filter(Boolean);
            let result = { ok: true, files: [] };
            if (files.length && CONFIG.driveUploadUrl) {
                const nom = [$('[name="prenom"]', form), $('[name="nom"]', form)].filter(Boolean).map(el => el.value.trim()).join(' ');
                result = await uploadToDrive(files, { form: cfg.form, nom });
            }
            const driveFiles = result.files || [];
            if (result.ok) {
                setLabel(T.finishing);
                result = await sendMail(driveFiles, result.folder);
            }
            setBusy(false);
            if (result.detail) console.warn('Formulaire :', result.detail);

            if (result.ok) {
                status.textContent = '';
                showCard('ok', T.okTitle, isCareer ? T.okTextCareer : T.okText, [
                    btn(T.okAgain, 'btn--dark', () => { hideCard(); resetForm(); })
                ]);
                resetForm();
                return;
            }
            status.textContent = '';
            if (result.error === 'network' && !navigator.onLine) { showOffline(result.detail); return; }
            showCard('fail', T.failTitle, result.error === 'file' ? T.failFile : T.failText, [
                btn(T.retry, 'btn--dark', () => send()),
                btn(T.viaWa, 'btn--wa', () => sendViaWhatsApp()),
                btn(T.back, 'btn--outline', () => hideCard())
            ], result.detail);
        }
    });

    /* ===================== DÉFILEMENT HORIZONTAL (mode natif) ===================== */
    const hSection = $('#interventions');
    const hViewport = hSection && $('.h-viewport', hSection);
    const hBar = hSection && $('.h-progress__bar', hSection);
    const updateHBar = () => {
        if (!hSection || hSection.classList.contains('is-pinned')) return;
        const max = hViewport.scrollWidth - hViewport.clientWidth;
        hBar.style.transform = `scaleX(${max > 0 ? hViewport.scrollLeft / max : 1})`;
    };
    if (hSection) {
        hViewport.addEventListener('scroll', updateHBar, { passive: true });
        window.addEventListener('resize', updateHBar);
        updateHBar();
    }

    /* =============================================================
       ANIMATIONS
       ============================================================= */
    if (!hasGSAP || prefersReduced) { removeLoader(); return; }
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add('js-motion');

    /* Défilement fluide avec inertie (molette / pavé tactile ; tactile natif) */
    if (typeof window.Lenis !== 'undefined') {
        lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add(time => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
    }

    /* Découpe des titres en mots masqués */
    function splitWords(el, withMask) {
        if (!el) return [];
        const walk = node => {
            Array.from(node.childNodes).forEach(child => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const frag = document.createDocumentFragment();
                    child.textContent.split(/(\s+)/).forEach(part => {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
                        const w = document.createElement('span');
                        w.className = 'word';
                        w.textContent = part;
                        if (withMask) {
                            const m = document.createElement('span');
                            m.className = 'word-mask';
                            m.append(w);
                            frag.append(m);
                        } else frag.append(w);
                    });
                    child.replaceWith(frag);
                } else if (child.nodeType === Node.ELEMENT_NODE) walk(child);
            });
        };
        walk(el);
        return $$('.word', el);
    }

    /* ---------- Entrée de page ---------- */
    let intro;
    if (page === 'home') {
        splitWords($('.hero__title'), true);
        intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
            .from('.hero__media', { clipPath: desktopMQ.matches ? 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)' : 'inset(100% 0% 0% 0% round 24px)', duration: 1.3, ease: 'power4.inOut' }, 0)
            .fromTo('.hero__frame img', { scale: 1.35 }, { scale: 1.18, duration: 1.8 }, 0)
            .from('.hero__eyebrow', { y: 20, autoAlpha: 0, duration: 0.6 }, 0.15)
            .from('.hero__title .word', { yPercent: 115, duration: 1, stagger: 0.05, ease: 'power4.out' }, 0.25)
            .from(['.hero__lead', '.hero__ctas'], { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.12 }, 0.7)
            .from('.hero__stats li', { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.1 }, 0.95)
            .add(countUp, 0.95)
            .from('.hero__badge', { y: 30, autoAlpha: 0, scale: 0.95, duration: 0.8, ease: 'back.out(1.6)' }, 1.1);
    } else if ($('.page-hero')) {
        splitWords($('.page-hero h1'), true);
        intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
            .fromTo('.page-hero__bg img', { scale: 1.25 }, { scale: 1.1, duration: 1.8 }, 0)
            .from('.crumbs', { y: 12, autoAlpha: 0, duration: 0.5 }, 0.1)
            .from('.page-hero .eyebrow', { y: 16, autoAlpha: 0, duration: 0.5 }, 0.15)
            .from('.page-hero h1 .word', { yPercent: 115, duration: 1, stagger: 0.05, ease: 'power4.out' }, 0.2)
            .from(['.page-hero__lead', '.page-hero__ctas', '.page-hero__note'], { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 0.6);
    }

    function countUp() {
        $$('[data-count]').forEach(el => {
            const end = parseFloat(el.dataset.count);
            const obj = { v: 0 };
            el.textContent = '0';
            gsap.to(obj, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(obj.v)); } });
        });
    }
    const splitTitles = $$('[data-split]').map(h => ({ h, words: splitWords(h, true) }));
    const manifestos = $$('[data-manifesto]').map(el => ({ el, words: splitWords(el, false) }));

    initHorizontal();
    initScroll();
    if ($('#loader')) runLoader(() => intro && intro.play());
    else { removeLoader(); if (intro) intro.play(); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    window.addEventListener('load', () => ScrollTrigger.refresh());

    function removeLoader() { root.classList.remove('has-loader', 'is-loading'); const l = $('#loader'); if (l) l.remove(); }

    /* ---------- Animations au scroll ---------- */
    function initScroll() {
        // Micro-parallaxe (≈ 10 %)
        if ($('.hero')) {
            const st = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
            gsap.to('.hero__frame img', { yPercent: 8, ease: 'none', scrollTrigger: st });
            gsap.to('.hero__inner', { y: -40, ease: 'none', scrollTrigger: {...st } });
            gsap.to('.hero__fibres', { yPercent: 10, ease: 'none', scrollTrigger: {...st } });
        }
        if ($('.page-hero')) gsap.to('.page-hero__bg img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.page-hero', start: 'top top', end: 'bottom top', scrub: true } });
        $$('[data-bg-parallax]').forEach(sec => {
            const img = $('img', sec);
            gsap.fromTo(img, { yPercent: -8, scale: 1.18 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // Images : cadre qui s'ouvre + léger dézoom, puis micro-parallaxe
        $$('[data-reveal-img]').forEach(fig => {
            const img = $('img', fig);
            gsap.fromTo(fig, { clipPath: 'inset(14% 6% 14% 6% round 1.5rem)' }, { clipPath: 'inset(0% 0% 0% 0% round 0rem)', duration: 1.3, ease: 'power3.out', scrollTrigger: { trigger: fig, start: 'top 88%', once: true } });
            gsap.fromTo(img, { scale: 1.3 }, { scale: 1.14, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: fig, start: 'top 88%', once: true } });
            gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // Titres qui sortent d'un masque
        splitTitles.forEach(({ h, words }) => gsap.from(words, { yPercent: 110, opacity: 0, duration: 0.9, stagger: 0.035, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }));
        // Textes qui s'illuminent mot à mot
        manifestos.forEach(({ el, words }) => gsap.fromTo(words, { opacity: 0.15 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 50%', scrub: true } }));

        $$('[data-reveal]').forEach(el => gsap.from(el, { y: 32, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
        $$('[data-stagger]').forEach(group => {
            const items = Array.from(group.children);
            gsap.set(items, { y: 36, autoAlpha: 0 });
            ScrollTrigger.batch(items, { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12, ease: 'power3.out', overwrite: true }) });
        });

        // Accueil : blocs services
        storySteps.forEach(step => {
            const parts = Array.from(step.children).filter(c => !c.classList.contains('story__media'));
            gsap.from(parts, { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: step, start: 'top 75%', once: true } });
        });

        // Méthode : fibre qui se remplit
        const stepsWrap = $('.steps-wrap');
        if (stepsWrap) {
            gsap.fromTo($('.steps__fill', stepsWrap), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: stepsWrap, start: 'top 65%', end: 'bottom 65%', scrub: 0.5 } });
            $$('.step', stepsWrap).forEach(step => ScrollTrigger.create({ trigger: step, start: 'top 65%', onEnter: () => step.classList.add('is-active'), onLeaveBack: () => step.classList.remove('is-active') }));
        }

        // À propos : ligne du parcours qui se trace
        const tl = $('.timeline__line');
        if (tl) gsap.fromTo(tl, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });

        // Footer : grand « DMTO » tracé au scroll
        const giant = $$('.footer__giant path');
        if (giant.length) gsap.to(giant, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', stagger: 0.25, scrollTrigger: { trigger: '.footer__giant', start: 'top 92%', once: true } });
    }

    /* ---------- Défilement horizontal épinglé (accueil, grand écran) ---------- */
    function initHorizontal() {
        if (!hSection) return;
        const track = $('.h-track', hSection);
        gsap.matchMedia().add('(min-width: 64rem) and (min-height: 46rem)', () => {
            hSection.classList.add('is-pinned');
            hViewport.scrollLeft = 0;
            const dist = () => Math.max(0, track.scrollWidth - hViewport.clientWidth);
            const tween = gsap.to(track, {
                x: () => -dist(),
                ease: 'none',
                scrollTrigger: { trigger: hSection, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: self => { hBar.style.transform = `scaleX(${self.progress})`; } }
            });
            $$('.h-card__media img', hSection).forEach(img => gsap.fromTo(img, { xPercent: -6, scale: 1.15 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.h-card'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } }));
            return () => {
                hSection.classList.remove('is-pinned');
                updateHBar();
            };
        });
    }

    /* ---------- Points le long de l'éclair (intro) ---------- */
    function boltPoints(n) {
        const P = [
            [120, 66],
            [84, 116],
            [116, 124],
            [80, 174]
        ];
        const seg = [];
        let total = 0;
        for (let i = 0; i < P.length - 1; i++) {
            const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
            seg.push(l);
            total += l;
        }
        return Array.from({ length: n }, (_, k) => {
            let d = (total * k) / (n - 1);
            let i = 0;
            while (i < seg.length - 1 && d > seg[i]) {
                d -= seg[i];
                i++;
            }
            const t = Math.min(d / seg[i], 1);
            return { x: P[i][0] + (P[i + 1][0] - P[i][0]) * t, y: P[i][1] + (P[i + 1][1] - P[i][1]) * t };
        });
    }

    /* =============================================================
       INTRO (accueil) : bulles → éclair → le point bleu dessine les bandes,
       écrit « DMTO », entoure l'emblème → le logo rejoint le header
       ============================================================= */
    /* Intro courte (~2 s) : le logo se dessine, puis le rideau bleu nuit remonte */
    function runQuickLoader(onReveal) {
        const loader = $('#loader');
        const logo = $('.loader__logo', loader),
            bg = $('.loader__bg', loader);
        const outline = $('.ld-outline', loader),
            stripes = $$('.ld-stripe', loader),
            bolt = $('.ld-bolt', loader),
            word = $('.ld-word', loader);
        let finished = false,
            revealed = false,
            tl = null;
        const reveal = () => { if (!revealed) { revealed = true; onReveal(); } };
        const finish = () => {
            if (finished) return;
            finished = true;
            if (tl) tl.kill();
            try { sessionStorage.setItem(CONFIG.introKey, '1'); } catch (e) { /* navigation privée */ }
            removeLoader();
            if (lenis) lenis.start();
            reveal();
            ScrollTrigger.refresh();
        };
        if (lenis) lenis.stop();
        window.scrollTo(0, 0);
        $('.loader__skip', loader).addEventListener('click', finish);
        loader.addEventListener('click', finish); // un clic n'importe où passe l'intro

        const oLen = outline.getTotalLength();
        gsap.set(outline, { opacity: 1, strokeDasharray: oLen, strokeDashoffset: oLen });
        gsap.set(stripes, { opacity: 1, scaleX: 0, transformOrigin: '0% 50%' });
        gsap.set(word, { opacity: 0, x: -24 });

        tl = gsap.timeline({ delay: 0.05, onComplete: finish, defaults: { ease: 'power3.out' } })
            .from(logo, { scale: 0.92, opacity: 0, duration: 0.35 }, 0)
            .to(outline, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 0)
            .to(stripes, { scaleX: 1, duration: 0.28, stagger: 0.025, ease: 'power2.out' }, 0.08)
            .to(bolt, { strokeDashoffset: 0, duration: 0.25, ease: 'power2.in' }, 0.3)
            .to(bolt, { stroke: '#ffffff', duration: 0.2 }, 0.55)
            .to(word, { opacity: 1, x: 0, duration: 0.4 }, 0.2)
            .addLabel('out', 1.0) // le logo reste affiché un court instant avant le rideau
            .to(logo, { y: -30, opacity: 0, duration: 0.3, ease: 'power2.in' }, 'out')
            .to(bg, { yPercent: -100, duration: 0.5, ease: 'power3.inOut' }, 'out')
            .add(reveal, 'out+=0.1');
        tl.timeScale(0.8); // intro ≈ 2 s (dessin un peu plus posé)
    }

    function runLoader(onReveal) {
        const loader = $('#loader');
        if (!root.classList.contains('has-loader')) {
            removeLoader();
            onReveal();
            return;
        }
        if (root.dataset.intro !== 'full') return runQuickLoader(onReveal);
        const logo = $('.loader__logo', loader),
            bg = $('.loader__bg', loader),
            skip = $('.loader__skip', loader);
        const dotsG = $('.ld-dots', loader),
            dots = $$('.ld-dot', loader),
            bolt = $('.ld-bolt', loader);
        const outline = $('.ld-outline', loader),
            stripes = $$('.ld-stripe', loader);
        const word = $('.ld-word', loader),
            letters = $$('.ld-letter', loader),
            pen = $('.ld-pen', loader);
        const target = $('#brand-logo');
        const W = { x: 228, y: 47, s: 1.45 },
            C = { x: 100, y: 120 },
            R = 40;
        const pts = boltPoints(dots.length);
        let finished = false,
            tl = null,
            spin = null,
            fly = null;

        if (lenis) lenis.stop();
        window.scrollTo(0, 0);
        const finish = () => {
            if (finished) return;
            finished = true;
            if (tl) tl.kill();
            if (spin) spin.kill();
            try { sessionStorage.setItem(CONFIG.introKey, '1'); } catch (e) { /* navigation privée */ }
            removeLoader();
            if (lenis) lenis.start();
            onReveal();
            ScrollTrigger.refresh();
        };
        skip.addEventListener('click', finish);

        const pp = { x: 34, y: 41 };
        const drawPen = () => pen.setAttribute('transform', `translate(${pp.x.toFixed(2)} ${pp.y.toFixed(2)})`);
        const penTo = (x, y, duration, ease = 'power2.inOut') => ({ x, y, duration, ease, onUpdate: drawPen });
        const oLen = outline.getTotalLength();
        outline.style.strokeDasharray = `${oLen}`;
        outline.style.strokeDashoffset = `${oLen}`;
        const getFly = () => {
            if (fly) return fly;
            const t = target.getBoundingClientRect(),
                s = logo.getBoundingClientRect();
            fly = { x: t.left - s.left, y: t.top - s.top, scale: t.width / s.width };
            return fly;
        };

        gsap.set(logo, { x: 0, xPercent: 36.3, scale: 1.35, transformOrigin: '13.7% 50%' });
        dotsG.style.animation = 'none';
        const state = { a: 0 };
        const place = () => dots.forEach((d, i) => {
            const t = state.a + i * (Math.PI * 2 / dots.length);
            d.setAttribute('cx', (C.x + R * Math.cos(t)).toFixed(2));
            d.setAttribute('cy', (C.y + R * Math.sin(t)).toFixed(2));
        });
        place();
        spin = gsap.to(state, { a: Math.PI * 2, duration: 1.6, ease: 'none', repeat: -1, onUpdate: place });

        tl = gsap.timeline({ delay: 0.15, onComplete: finish });
        tl.timeScale(1.8); // intro ≈ 4 s au lieu de ≈ 8 s : le site apparaît plus vite
        tl.to({}, { duration: 0.9 }).add(() => spin.kill()).addLabel('scatter');
        dots.forEach((d, i) => {
            tl.to(d, { attr: { cx: C.x + gsap.utils.random(-80, 80), cy: C.y + gsap.utils.random(-90, 90) }, opacity: 1, duration: 0.45, ease: 'power2.out' }, 'scatter');
            tl.to(d, { attr: { cx: pts[i].x, cy: pts[i].y }, duration: 0.55, ease: 'back.out(1.7)' }, `scatter+=${0.45 + i * 0.03}`);
        });
        tl.addLabel('bolt', '>-0.05')
            .to(bolt, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.inOut' }, 'bolt')
            .to(dots, { attr: { r: 0 }, duration: 0.3, stagger: 0.04, ease: 'power2.in' }, 'bolt+=0.05')
            .to(bolt, { stroke: '#ffffff', duration: 0.3 }, 'bolt+=0.45');

        tl.addLabel('stripes', 'bolt+=0.4')
            .add(() => {
                pp.x = 34;
                pp.y = 41;
                drawPen();
            }, 'stripes')
            .to(pen, { opacity: 1, duration: 0.2 }, 'stripes');
        stripes.forEach((rect, i) => {
            const y = 34 + i * 19.2 + 7,
                ltr = i % 2 === 0;
            const x0 = ltr ? 34 : 166,
                x1 = ltr ? 166 : 34;
            gsap.set(rect, { scaleX: 0, opacity: 1, transformOrigin: ltr ? '0% 50%' : '100% 50%' });
            tl.to(pp, penTo(x0, y, 0.04, 'none')).to(pp, penTo(x1, y, 0.09, 'none'), '>').to(rect, { scaleX: 1, duration: 0.09, ease: 'none' }, '<');
        });

        tl.addLabel('word', '>')
            .to(logo, { xPercent: 0, scale: 1, duration: 0.5, ease: 'power2.inOut' }, 'word')
            .to(pp, penTo(W.x + W.s * 20, W.y + W.s * 85, 0.5), 'word');
        const lens = letters.map(l => l.getTotalLength());
        const totalLen = lens.reduce((a, b) => a + b, 0);
        letters.forEach((path, i) => {
            const start = path.getPointAtLength(0),
                prog = { p: 0 };
            if (i > 0) tl.to(pp, penTo(W.x + W.s * start.x, W.y + W.s * start.y, 0.04, 'none'));
            tl.to(prog, {
                p: 1,
                duration: 0.6 * (lens[i] / totalLen),
                ease: 'none',
                onUpdate: () => {
                    const pt = path.getPointAtLength(lens[i] * prog.p);
                    pp.x = W.x + W.s * pt.x;
                    pp.y = W.y + W.s * pt.y;
                    drawPen();
                }
            });
        });
        tl.to(word, { opacity: 1, duration: 0.3, ease: 'power2.out' }, '>')
            .to(pp, penTo(100, 12, 0.35), '<')
            .addLabel('outline', '>');
        const oProg = { p: 0 };
        tl.to(oProg, {
            p: 1,
            duration: 0.65,
            ease: 'power1.inOut',
            onStart: () => { outline.style.opacity = '1'; },
            onUpdate: () => {
                const pt = outline.getPointAtLength(oLen * oProg.p);
                pp.x = pt.x;
                pp.y = pt.y;
                drawPen();
                outline.style.strokeDashoffset = `${oLen * (1 - oProg.p)}`;
            }
        }, 'outline').to(pen, { opacity: 0, duration: 0.25 }, '>');

        tl.addLabel('fly', '>-0.05')
            .to(logo, { x: () => getFly().x, y: () => getFly().y, scale: () => getFly().scale, transformOrigin: '0% 0%', duration: 0.9, ease: 'power3.inOut', force3D: false }, 'fly')
            .to(outline, { attr: { stroke: '#1B2D4F' }, duration: 0.6 }, 'fly+=0.1')
            .to(word, { attr: { stroke: '#1B2D4F' }, duration: 0.6 }, 'fly+=0.1')
            .to(bg, { opacity: 0, duration: 0.7, ease: 'power2.out' }, 'fly+=0.25')
            .to(skip, { autoAlpha: 0, duration: 0.3 }, 'fly')
            .add(onReveal, 'fly+=0.4');
    }
})();
/* =====================================================================
   RÉALISATIONS : diaporama qui défile seul (3 s par photo) + compteurs
   - défile seulement quand il est visible à l'écran et que l'onglet est actif
   - bouton pause, flèches, miniatures, flèches du clavier, glisser du doigt
   ===================================================================== */
(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.querySelectorAll('[data-slideshow]').forEach((show) => {
        const slides = [...show.querySelectorAll('.rz-slide')];
        const texts = [...show.querySelectorAll('.rz-txt')];
        const thumbs = [...show.querySelectorAll('.rz-thumb')];
        const fills = [...show.querySelectorAll('.rz-bars i')];
        const count = show.querySelector('.rz-count');
        const pauseBtn = show.querySelector('.rz-pause');
        const stage = show.querySelector('.rz-stage');
        const n = slides.length;
        const MS = parseInt(show.dataset.interval, 10) || 3000;
        let cur = 0, elapsed = 0, last = 0, userPaused = false, inView = false;

        const go = (i) => {
            cur = (i + n) % n;
            slides.forEach((s, k) => s.classList.toggle('is-on', k === cur));
            texts.forEach((t, k) => {
                t.classList.toggle('is-on', k === cur);
                t.setAttribute('aria-hidden', String(k !== cur));
            });
            thumbs.forEach((t, k) => t.classList.toggle('is-on', k === cur));
            fills.forEach((f, k) => (f.style.transform = `scaleX(${k < cur ? 1 : 0})`));
            if (count) count.textContent = `${cur + 1} / ${n}`;
            // la miniature active reste visible dans la bande (téléphone)
            const th = thumbs[cur];
            if (th && th.parentElement.scrollWidth > th.parentElement.clientWidth) {
                th.parentElement.scrollTo({ left: th.offsetLeft - 8, behavior: reduce ? 'auto' : 'smooth' });
            }
            elapsed = 0;
        };

        const tick = (t) => {
            const dt = last ? t - last : 0;
            last = t;
            if (!userPaused && inView && !document.hidden) {
                elapsed += dt;
                if (fills[cur]) fills[cur].style.transform = `scaleX(${Math.min(elapsed / MS, 1)})`;
                if (elapsed >= MS) go(cur + 1);
            }
            requestAnimationFrame(tick);
        };

        show.querySelector('.rz-nav--prev').addEventListener('click', () => go(cur - 1));
        show.querySelector('.rz-nav--next').addEventListener('click', () => go(cur + 1));
        thumbs.forEach((t, k) => t.addEventListener('click', () => go(k)));
        pauseBtn.addEventListener('click', () => {
            userPaused = !userPaused;
            show.classList.toggle('is-paused', userPaused);
            pauseBtn.setAttribute('aria-label', userPaused ? pauseBtn.dataset.labelPlay : pauseBtn.dataset.labelPause);
        });
        show.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
        });

        let x0 = null;
        stage.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; });
        stage.addEventListener('pointerup', (e) => {
            if (x0 === null) return;
            const dx = e.clientX - x0;
            x0 = null;
            if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
        });
        stage.addEventListener('pointercancel', () => { x0 = null; });

        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => entries.forEach((en) => { inView = en.isIntersecting; }), { threshold: 0.35 }).observe(show);
        } else inView = true;

        go(0);
        requestAnimationFrame(tick);
    });

    // Chiffres clés : comptent de 0 à leur valeur quand ils apparaissent (« 4 000 » en français)
    const nums = [...document.querySelectorAll('[data-rz-count]')];
    if (!nums.length) return;
    const lang = (document.documentElement.lang || 'fr').slice(0, 2);
    const fmt = (v) => Math.round(v).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB');
    const run = (el) => {
        const end = parseFloat(el.dataset.rzCount);
        if (reduce) { el.textContent = fmt(end); return; }
        const t0 = performance.now(), D = 1400;
        const step = (t) => {
            const p = Math.min((t - t0) / D, 1);
            el.textContent = fmt(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => entries.forEach((en) => {
            if (en.isIntersecting) { run(en.target); io.unobserve(en.target); }
        }), { threshold: 0.6 });
        nums.forEach((el) => io.observe(el));
    } else nums.forEach(run);
})();
