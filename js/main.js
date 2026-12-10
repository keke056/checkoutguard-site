/**
 * CheckoutGuard — Script Multi-Pages (100 % Hors-Ligne, Vanilla JS)
 * Transitions fluides en flou entre pages, navigation mobile, console interactive,
 * aperçu de rapport, accordéon FAQ et validation du formulaire d'audit.
 */

(function () {
  'use strict';

  const API_BASE_URL = 'https://api.checkoutguard.fr';

  /* ==========================================================================
     1. Transitions fluides en mode flou entre pages HTML
     ========================================================================== */
  const pageStage = document.querySelector('main.page-stage');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.addEventListener('pageshow', () => {
    if (pageStage) {
      pageStage.classList.remove('is-leaving');
    }
  });

  if (pageStage && !prefersReducedMotion) {
    document.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const link = event.target.closest('a[href]');
      if (!link) return;

      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        link.target === '_blank' ||
        link.hasAttribute('download')
      ) {
        return;
      }

      // Évite de relancer la transition si on clique sur la page déjà ouverte
      const currentFile = window.location.pathname.split('/').pop() || 'index.html';
      const targetFile = href.split('#')[0] || 'index.html';
      if (targetFile === currentFile && !href.includes('#')) {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      event.preventDefault();
      pageStage.classList.add('is-leaving');
      setTimeout(() => {
        window.location.href = href;
      }, 210);
    });
  }

  /* ==========================================================================
     2. Menu Mobile Accessible
     ========================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');

  function closeMobileMenu() {
    if (!navToggle || !mainNav) return;
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Ouvrir le menu');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
        closeMobileMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        mainNav.classList.contains('is-open') &&
        !mainNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMobileMenu();
      }
    });
  }

  /* ==========================================================================
     3. Console Interactive du Hero (Page Accueil)
     ========================================================================== */
  const btnConsoleOk = document.getElementById('btn-console-ok');
  const btnConsoleIncident = document.getElementById('btn-console-incident');
  const btnConsoleReplay = document.getElementById('btn-console-replay');

  if (btnConsoleOk && btnConsoleIncident && btnConsoleReplay) {
    const consoleGlobalPill = document.getElementById('console-global-pill');
    const probeDesktopCard = document.getElementById('probe-desktop-card');
    const probeDesktopTime = document.getElementById('probe-desktop-time');
    const probeDesktopFlow = document.getElementById('probe-desktop-flow');
    const probeMobileCard = document.getElementById('probe-mobile-card');
    const probeMobileTime = document.getElementById('probe-mobile-time');
    const probeMobileFlow = document.getElementById('probe-mobile-flow');
    const metricScore = document.getElementById('metric-score');
    const metricSsl = document.getElementById('metric-ssl');
    const metricFiles = document.getElementById('metric-files');
    const metricTtfb = document.getElementById('metric-ttfb');
    const consoleLogText = document.getElementById('console-log-text');

    let currentConsoleMode = 'ok';
    let replayTimers = [];

    function clearReplayTimers() {
      replayTimers.forEach((t) => clearTimeout(t));
      replayTimers = [];
    }

    function renderConsoleState(mode) {
      clearReplayTimers();
      currentConsoleMode = mode;

      btnConsoleOk.classList.toggle('is-active', mode === 'ok');
      btnConsoleIncident.classList.toggle('is-active', mode === 'incident');

      if (mode === 'ok') {
        consoleGlobalPill.textContent = 'PAIEMENT OK';
        consoleGlobalPill.className = 'soc-live-pill';

        probeDesktopCard.classList.remove('is-error');
        probeDesktopTime.textContent = '2.4s';
        probeDesktopTime.className = 'probe-timing';
        probeDesktopFlow.innerHTML =
          '<span class="flow-step flow-step-ok">Ajout panier OK</span>' +
          '<span class="flow-arrow" aria-hidden="true">→</span>' +
          '<span class="flow-step flow-step-ok">Page paiement atteinte (Stripe)</span>';

        probeMobileCard.classList.remove('is-error');
        probeMobileTime.textContent = '3.1s';
        probeMobileTime.className = 'probe-timing';
        probeMobileFlow.innerHTML =
          '<span class="flow-step flow-step-ok">Bannière cookies fermée</span>' +
          '<span class="flow-arrow" aria-hidden="true">→</span>' +
          '<span class="flow-step flow-step-ok">Page paiement atteinte</span>';

        metricScore.textContent = '95 / 100';
        metricScore.className = 'soc-metric-val is-ok';
        metricSsl.textContent = 'Valide (82j)';
        metricFiles.textContent = '0 exposé';
        metricTtfb.textContent = '210 ms';
        consoleLogText.textContent = 'Captures enregistrées • Session effacée aussitôt';
      } else {
        consoleGlobalPill.textContent = 'ALERTE MOBILE';
        consoleGlobalPill.className = 'soc-live-pill is-crit';

        probeDesktopCard.classList.remove('is-error');
        probeDesktopTime.textContent = '2.4s';
        probeDesktopTime.className = 'probe-timing';
        probeDesktopFlow.innerHTML =
          '<span class="flow-step flow-step-ok">Ajout panier OK</span>' +
          '<span class="flow-arrow" aria-hidden="true">→</span>' +
          '<span class="flow-step flow-step-ok">Page paiement atteinte (Stripe)</span>';

        probeMobileCard.classList.add('is-error');
        probeMobileTime.textContent = '8.4s • Échec';
        probeMobileTime.className = 'probe-timing is-crit';
        probeMobileFlow.innerHTML =
          '<span class="flow-step flow-step-crit">Pop-up masque le bouton</span>' +
          '<span class="flow-arrow" aria-hidden="true">→</span>' +
          '<span class="flow-step flow-step-crit">Paiement bloqué</span>';

        metricScore.textContent = '82 / 100';
        metricScore.className = 'soc-metric-val is-warn';
        metricSsl.textContent = 'Valide (82j)';
        metricFiles.textContent = '0 exposé';
        metricTtfb.textContent = '235 ms';
        consoleLogText.textContent = 'Alerte E-mail + Slack envoyée avec capture d’écran';
      }
    }

    function runLiveScanSimulation() {
      clearReplayTimers();
      const endMode = currentConsoleMode;

      consoleGlobalPill.textContent = 'TEST EN COURS…';
      consoleGlobalPill.className = 'soc-live-pill is-scanning';

      probeDesktopCard.classList.remove('is-error');
      probeMobileCard.classList.remove('is-error');

      probeDesktopTime.textContent = '…';
      probeDesktopTime.className = 'probe-timing';
      probeDesktopFlow.innerHTML = '<span class="flow-step">Test ordinateur en cours…</span>';

      probeMobileTime.textContent = 'En attente';
      probeMobileTime.className = 'probe-timing';
      probeMobileFlow.innerHTML = '<span class="flow-step">Test mobile en attente…</span>';

      consoleLogText.textContent = 'Étape 1/3 : Parcours sur ordinateur & ajout au panier…';

      replayTimers.push(
        setTimeout(() => {
          probeDesktopTime.textContent = '2.4s';
          probeDesktopFlow.innerHTML =
            '<span class="flow-step flow-step-ok">Ajout panier OK</span>' +
            '<span class="flow-arrow" aria-hidden="true">→</span>' +
            '<span class="flow-step flow-step-ok">Page paiement atteinte (Stripe)</span>';

          probeMobileTime.textContent = '…';
          probeMobileFlow.innerHTML = '<span class="flow-step">Test mobile & fermeture cookies…</span>';
          consoleLogText.textContent = 'Étape 2/3 : Vérification du parcours sur smartphone…';
        }, 520)
      );

      replayTimers.push(
        setTimeout(() => {
          consoleLogText.textContent = 'Étape 3/3 : Contrôle du cadenas SSL, vitesse & sécurité…';
        }, 1000)
      );

      replayTimers.push(
        setTimeout(() => {
          renderConsoleState(endMode);
        }, 1480)
      );
    }

    btnConsoleOk.addEventListener('click', () => renderConsoleState('ok'));
    btnConsoleIncident.addEventListener('click', () => renderConsoleState('incident'));
    btnConsoleReplay.addEventListener('click', runLiveScanSimulation);
  }

  /* ==========================================================================
     4. Aperçu Interactif du Rapport HTML (Page Rapports)
     ========================================================================== */
  const reportModeBtns = document.querySelectorAll('[data-report-mode]');
  if (reportModeBtns.length > 0) {
    const reportFilename = document.getElementById('report-filename');
    const reportStatusPill = document.getElementById('report-status-pill');
    const reportAlertBanner = document.getElementById('report-alert-banner');
    const rkpiScore = document.getElementById('rkpi-score');
    const rkpiMobileStatus = document.getElementById('rkpi-mobile-status');
    const rkpiMobileSub = document.getElementById('rkpi-mobile-sub');
    const reportMobileBadge = document.getElementById('report-mobile-badge');
    const reportMobileStep3 = document.getElementById('report-mobile-step3');
    const mobileBlockingOverlay = document.getElementById('mobile-blocking-overlay');
    const reportMobileStamp = document.getElementById('report-mobile-stamp');
    const uptimeBarToday = document.getElementById('uptime-bar-today');
    const reportUptimeBadge = document.getElementById('report-uptime-badge');
    const reportIncidentLogSummary = document.getElementById('report-incident-log-summary');

    function setReportPreviewMode(mode) {
      reportModeBtns.forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-report-mode') === mode);
      });

      if (mode === 'healthy') {
        reportFilename.textContent = 'audit_maison-nordique_2026-12-03.html — Rapport prêt à ouvrir';
        reportStatusPill.textContent = '✓ Paiement & Sécurité OK';
        reportStatusPill.className = 'report-status-pill';
        reportAlertBanner.classList.remove('is-visible');

        rkpiScore.textContent = '95 / 100';
        rkpiScore.className = 'report-kpi-val is-ok';

        rkpiMobileStatus.textContent = 'VALIDÉ';
        rkpiMobileStatus.className = 'report-kpi-val is-ok';
        rkpiMobileSub.textContent = 'Temps d’accès : 3.1s • 0 bug détecté';

        reportMobileBadge.textContent = 'PAIEMENT ATTEINT (3.1s)';
        reportMobileBadge.className = 'report-mini-badge';

        reportMobileStep3.className = '';
        reportMobileStep3.innerHTML =
          '<strong class="mono">PAIEMENT :</strong> Accès au formulaire mobile confirmé.';

        mobileBlockingOverlay.classList.remove('is-visible');

        reportMobileStamp.className = 'playwright-stamp';
        reportMobileStamp.textContent = 'Capture mobile validée';

        uptimeBarToday.className = 'uptime-bar';
        reportUptimeBadge.textContent = '99.8 % disponible';
        reportUptimeBadge.className = 'report-mini-badge';

        reportIncidentLogSummary.textContent =
          'Historique sur 30j : aucun blocage critique de paiement enregistré.';
      } else {
        reportFilename.textContent = 'alerte_maison-nordique_2026-12-03.html — Pièce jointe d’alerte';
        reportStatusPill.textContent = '✕ Alerte Critique Détectée';
        reportStatusPill.className = 'report-status-pill is-crit';
        reportAlertBanner.classList.add('is-visible');

        rkpiScore.textContent = '82 / 100';
        rkpiScore.className = 'report-kpi-val is-warn';

        rkpiMobileStatus.textContent = 'BLOQUÉ';
        rkpiMobileStatus.className = 'report-kpi-val is-crit';
        rkpiMobileSub.textContent = 'Temps d’accès : 8.4s • 1 bug bloquant';

        reportMobileBadge.textContent = 'ÉCHEC PARCOURS (8.4s)';
        reportMobileBadge.className = 'report-mini-badge is-crit';

        reportMobileStep3.className = 'is-failed';
        reportMobileStep3.innerHTML =
          '<strong class="mono">ÉCHEC :</strong> Bouton « Valider et payer » recouvert par un pop-up.';

        mobileBlockingOverlay.classList.add('is-visible');

        reportMobileStamp.className = 'playwright-stamp is-crit';
        reportMobileStamp.textContent = 'Capture de l’erreur jointe à l’alerte';

        uptimeBarToday.className = 'uptime-bar is-crit';
        reportUptimeBadge.textContent = 'Incident en cours';
        reportUptimeBadge.className = 'report-mini-badge is-crit';

        reportIncidentLogSummary.textContent =
          'Historique sur 30j : 1 incident critique détecté aujourd’hui (paiement Mobile bloqué).';
      }
    }

    reportModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setReportPreviewMode(btn.getAttribute('data-report-mode'));
      });
    });
  }

  /* ==========================================================================
     5. Accordéon FAQ & Formulaire d'Audit Gratuit (Page Audit)
     ========================================================================== */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      const isCurrentlyOpen = item.classList.contains('is-open');
      faqItems.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.faq-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });

      if (!isCurrentlyOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });

  const auditForm = document.getElementById('audit-form');
  if (auditForm) {
    const shopUrlInput = document.getElementById('shop-url');
    const workEmailInput = document.getElementById('work-email');
    const shopUrlError = document.getElementById('shop-url-error');
    const workEmailError = document.getElementById('work-email-error');
    const auditSuccess = document.getElementById('audit-success');
    const confirmUrl = document.getElementById('confirm-url');
    const confirmEmail = document.getElementById('confirm-email');
    const resetAuditBtn = document.getElementById('reset-audit-form');

    function normalizeAndValidateUrl(rawValue) {
      const trimmed = rawValue.trim();
      if (!trimmed) {
        return { valid: false, message: 'Veuillez indiquer l’URL de votre boutique.' };
      }

      const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      try {
        const parsed = new URL(withProtocol);
        const hostname = parsed.hostname;
        const hasValidDomain =
          hostname.includes('.') &&
          !hostname.startsWith('.') &&
          !hostname.endsWith('.') &&
          hostname.split('.').pop().length >= 2;

        if (!['http:', 'https:'].includes(parsed.protocol) || !hasValidDomain) {
          return {
            valid: false,
            message: 'Veuillez saisir une URL valide (ex. https://www.votre-boutique.fr).'
          };
        }
        return {
          valid: true,
          normalized: parsed.origin + (parsed.pathname !== '/' ? parsed.pathname : '')
        };
      } catch {
        return {
          valid: false,
          message: 'Format d’URL invalide (ex. https://www.votre-boutique.fr).'
        };
      }
    }

    function validateEmail(rawValue) {
      const trimmed = rawValue.trim();
      if (!trimmed) {
        return { valid: false, message: 'Veuillez indiquer votre adresse e-mail professionnelle.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
        return {
          valid: false,
          message: 'Veuillez saisir une adresse e-mail valide (ex. prenom@entreprise.fr).'
        };
      }
      return { valid: true, normalized: trimmed };
    }

    shopUrlInput.addEventListener('input', () => {
      shopUrlInput.classList.remove('is-invalid');
      shopUrlError.textContent = '';
    });

    workEmailInput.addEventListener('input', () => {
      workEmailInput.classList.remove('is-invalid');
      workEmailError.textContent = '';
    });

    const auditSubmitBtn = auditForm.querySelector('button[type="submit"]');

    auditForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const urlCheck = normalizeAndValidateUrl(shopUrlInput.value);
      const emailCheck = validateEmail(workEmailInput.value);

      if (!urlCheck.valid) {
        shopUrlInput.classList.add('is-invalid');
        shopUrlError.textContent = urlCheck.message;
      } else {
        shopUrlInput.classList.remove('is-invalid');
        shopUrlError.textContent = '';
        shopUrlInput.value = urlCheck.normalized;
      }

      if (!emailCheck.valid) {
        workEmailInput.classList.add('is-invalid');
        workEmailError.textContent = emailCheck.message;
      } else {
        workEmailInput.classList.remove('is-invalid');
        workEmailError.textContent = '';
      }

      if (!urlCheck.valid) {
        shopUrlInput.focus();
        return;
      }
      if (!emailCheck.valid) {
        workEmailInput.focus();
        return;
      }

      const originalLabel = auditSubmitBtn ? auditSubmitBtn.textContent : '';
      if (auditSubmitBtn) {
        auditSubmitBtn.disabled = true;
        auditSubmitBtn.textContent = 'Lancement de l’audit en cours…';
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/audit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shop_url: urlCheck.normalized,
            work_email: emailCheck.normalized
          })
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          const errMsg =
            payload.detail ||
            'Impossible de lancer l’audit pour le moment. Veuillez réessayer dans quelques instants.';
          workEmailError.textContent = errMsg;
          return;
        }

        confirmUrl.textContent = urlCheck.normalized;
        confirmEmail.textContent = emailCheck.normalized;
        auditForm.style.display = 'none';
        auditSuccess.classList.add('is-visible');
      } catch {
        workEmailError.textContent =
          'Serveur momentanément injoignable. Vous pouvez également demander votre audit à checkout.tools@gmail.com.';
      } finally {
        if (auditSubmitBtn) {
          auditSubmitBtn.disabled = false;
          auditSubmitBtn.textContent = originalLabel;
        }
      }
    });

    if (resetAuditBtn) {
      resetAuditBtn.addEventListener('click', () => {
        auditForm.reset();
        auditSuccess.classList.remove('is-visible');
        auditForm.style.display = 'block';
        shopUrlInput.focus();
      });
    }
  }

  /* ==========================================================================
     6. Bascule Mensuel / Annuel + Mise à jour des liens Stripe (Page Tarifs)
     ========================================================================== */
  const billingBtns = document.querySelectorAll('[data-billing]');
  if (billingBtns.length > 0) {
    const priceValues = document.querySelectorAll('.pricing-value');
    const priceNotes = document.querySelectorAll('.pricing-note');
    const pricingCtas = document.querySelectorAll('.pricing-cta[data-monthly-href]');

    billingBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-billing');
        billingBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

        priceValues.forEach((el) => {
          const next = el.getAttribute(`data-${mode}`);
          if (next) el.textContent = next;
        });

        priceNotes.forEach((el) => {
          const nextNote = el.getAttribute(`data-${mode}-note`);
          if (nextNote) el.textContent = nextNote;
        });

        pricingCtas.forEach((cta) => {
          const nextHref = cta.getAttribute(`data-${mode}-href`);
          if (nextHref) cta.setAttribute('href', nextHref);
        });
      });
    });
  }

  /* ==========================================================================
     7. Formulaire de demande sur-mesure (Page Tarifs -> /api/contact)
     ========================================================================== */
  const customForm = document.getElementById('custom-plan-form');
  if (customForm) {
    const customEmail = document.getElementById('custom-email');
    const customShops = document.getElementById('custom-shops');
    const customDetails = document.getElementById('custom-details');
    const customEmailErr = document.getElementById('custom-email-error');
    const customShopsErr = document.getElementById('custom-shops-error');
    const customDetailsErr = document.getElementById('custom-details-error');
    const customSuccess = document.getElementById('custom-plan-success');
    const customConfirmEmail = document.getElementById('custom-confirm-email');
    const customConfirmShops = document.getElementById('custom-confirm-shops');
    const resetCustomBtn = document.getElementById('reset-custom-form');
    const customSubmitBtn = customForm.querySelector('button[type="submit"]');

    [
      [customEmail, customEmailErr],
      [customShops, customShopsErr],
      [customDetails, customDetailsErr]
    ].forEach(([field, errEl]) => {
      if (!field) return;
      field.addEventListener('input', () => {
        field.classList.remove('is-invalid');
        errEl.textContent = '';
      });
    });

    customForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      let firstInvalid = null;

      const emailVal = customEmail.value.trim();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        customEmail.classList.add('is-invalid');
        customEmailErr.textContent = 'Veuillez saisir une adresse e-mail professionnelle valide.';
        firstInvalid = firstInvalid || customEmail;
      }

      const shopsVal = customShops.value.trim();
      if (!shopsVal) {
        customShops.classList.add('is-invalid');
        customShopsErr.textContent = 'Veuillez indiquer le nombre de boutiques ou tunnels estimé.';
        firstInvalid = firstInvalid || customShops;
      }

      const detailsVal = customDetails.value.trim();
      if (detailsVal.length < 10) {
        customDetails.classList.add('is-invalid');
        customDetailsErr.textContent = 'Veuillez préciser brièvement vos demandes particulières.';
        firstInvalid = firstInvalid || customDetails;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const originalLabel = customSubmitBtn ? customSubmitBtn.textContent : '';
      if (customSubmitBtn) {
        customSubmitBtn.disabled = true;
        customSubmitBtn.textContent = 'Envoi en cours…';
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: emailVal,
            shops: shopsVal,
            details: detailsVal
          })
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          customDetailsErr.textContent =
            payload.detail || 'Erreur lors de l’envoi. Vous pouvez écrire directement à checkout.tools@gmail.com.';
          return;
        }

        customConfirmEmail.textContent = emailVal;
        customConfirmShops.textContent = shopsVal;
        customForm.style.display = 'none';
        customSuccess.classList.add('is-visible');
      } catch {
        customDetailsErr.textContent =
          'Serveur momentanément injoignable. Écrivez directement à checkout.tools@gmail.com.';
      } finally {
        if (customSubmitBtn) {
          customSubmitBtn.disabled = false;
          customSubmitBtn.textContent = originalLabel;
        }
      }
    });

    if (resetCustomBtn) {
      resetCustomBtn.addEventListener('click', () => {
        customForm.style.display = 'block';
        customSuccess.classList.remove('is-visible');
        customDetails.focus();
      });
    }
  }

  /* ==========================================================================
     8. Pop-up de consentement Cookies (Accepter / Refuser)
     ========================================================================== */
  const COOKIE_KEY = 'cg_cookie_consent';

  function createCookieBanner() {
    if (document.getElementById('cg-cookie-banner')) return document.getElementById('cg-cookie-banner');

    const banner = document.createElement('aside');
    banner.id = 'cg-cookie-banner';
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Gestion des cookies');
    banner.innerHTML =
      '<div class="cookie-banner-head">' +
        '<span class="cookie-banner-title">Cookies &amp; Confidentialité</span>' +
      '</div>' +
      '<p>' +
        'CheckoutGuard utilise uniquement le stockage technique nécessaire au bon fonctionnement du site (aucun traceur publicitaire). ' +
        'Consultez notre <a href="confidentialite.html">politique de confidentialité</a>.' +
      '</p>' +
      '<div class="cookie-banner-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" id="cg-cookie-reject">Tout refuser</button>' +
        '<button type="button" class="btn btn-primary btn-sm" id="cg-cookie-accept">Tout accepter</button>' +
      '</div>';

    document.body.appendChild(banner);

    const hideBanner = (choice) => {
      try {
        localStorage.setItem(COOKIE_KEY, choice);
      } catch {
        // Ignorer si stockage bloqué
      }
      banner.classList.remove('is-visible');
    };

    banner.querySelector('#cg-cookie-reject').addEventListener('click', () => hideBanner('rejected'));
    banner.querySelector('#cg-cookie-accept').addEventListener('click', () => hideBanner('accepted'));

    return banner;
  }

  function showCookieBanner() {
    const banner = createCookieBanner();
    requestAnimationFrame(() => {
      banner.classList.add('is-visible');
    });
  }

  let savedConsent = null;
  try {
    savedConsent = localStorage.getItem(COOKIE_KEY);
  } catch {
    savedConsent = null;
  }

  if (!savedConsent) {
    setTimeout(showCookieBanner, 250);
  }

  const openCookieBtn = document.getElementById('open-cookie-settings');
  if (openCookieBtn) {
    openCookieBtn.addEventListener('click', showCookieBanner);
  }
  document.querySelectorAll('[data-open-cookies]').forEach((btn) => {
    btn.addEventListener('click', showCookieBanner);
  });
})();
