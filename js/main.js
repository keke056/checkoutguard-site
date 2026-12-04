/**
 * CheckoutGuard — Interactions Front-End (Vanilla JS)
 * Navigation, panneau de contrôle interactif, aperçu de rapport fidèle,
 * accordéon FAQ et validation du formulaire d'audit gratuit.
 */

(function () {
  'use strict';

  /* ==========================================================================
     1. Barre de navigation & Menu Mobile
     ========================================================================== */
  const header = document.querySelector('.site-header');
  const navToggle = document.getElementById('nav-toggle');
  const mainNav = document.getElementById('main-nav');
  const navLinks = document.querySelectorAll('.main-nav a');

  function updateHeaderScrollState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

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

    navLinks.forEach((link) => {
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

  window.addEventListener('scroll', updateHeaderScrollState, { passive: true });
  updateHeaderScrollState();

  /* Suivi discret de la section active dans la barre de navigation */
  const trackedSections = document.querySelectorAll('main section[id]');
  const desktopNavLinks = document.querySelectorAll('.main-nav .nav-link');

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 180) {
          desktopNavLinks.forEach((link) => link.classList.remove('is-active'));
          return;
        }
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute('id');
            desktopNavLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
            });
          }
        });
      },
      {
        rootMargin: '-25% 0px -60% 0px',
        threshold: 0
      }
    );

    trackedSections.forEach((sec) => spyObserver.observe(sec));
  }

  /* ==========================================================================
     2. Panneau de contrôle du Hero (État nominal / Panne mobile / Relancer)
     ========================================================================== */
  const btnConsoleOk = document.getElementById('btn-console-ok');
  const btnConsoleIncident = document.getElementById('btn-console-incident');
  const btnConsoleReplay = document.getElementById('btn-console-replay');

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

    if (btnConsoleOk && btnConsoleIncident) {
      btnConsoleOk.classList.toggle('is-active', mode === 'ok');
      btnConsoleIncident.classList.toggle('is-active', mode === 'incident');
    }

    if (mode === 'ok') {
      consoleGlobalPill.textContent = 'CHECKOUT OK';
      consoleGlobalPill.className = 'soc-live-pill';

      probeDesktopCard.classList.remove('is-error');
      probeDesktopTime.textContent = '2.4s';
      probeDesktopTime.className = 'probe-timing';
      probeDesktopFlow.innerHTML =
        '<span class="flow-step flow-step-ok">Ajout panier OK</span>' +
        '<span class="flow-arrow" aria-hidden="true">→</span>' +
        '<span class="flow-step flow-step-ok">Checkout atteint (Stripe)</span>';

      probeMobileCard.classList.remove('is-error');
      probeMobileTime.textContent = '3.1s';
      probeMobileTime.className = 'probe-timing';
      probeMobileFlow.innerHTML =
        '<span class="flow-step flow-step-ok">Bannière cookies fermée</span>' +
        '<span class="flow-arrow" aria-hidden="true">→</span>' +
        '<span class="flow-step flow-step-ok">Checkout atteint</span>';

      metricScore.textContent = '95 / 100';
      metricScore.className = 'soc-metric-val is-ok';
      metricSsl.textContent = 'Valide (82j)';
      metricFiles.textContent = '0 exposé';
      metricTtfb.textContent = '210 ms';
      consoleLogText.textContent = 'Captures générées • Contexte navigateur détruit';
    } else {
      consoleGlobalPill.textContent = 'ALERTE MOBILE';
      consoleGlobalPill.className = 'soc-live-pill is-crit';

      probeDesktopCard.classList.remove('is-error');
      probeDesktopTime.textContent = '2.4s';
      probeDesktopTime.className = 'probe-timing';
      probeDesktopFlow.innerHTML =
        '<span class="flow-step flow-step-ok">Ajout panier OK</span>' +
        '<span class="flow-arrow" aria-hidden="true">→</span>' +
        '<span class="flow-step flow-step-ok">Checkout atteint (Stripe)</span>';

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
      consoleLogText.textContent = 'Alerte E-mail + Slack envoyée avec rapport HTML joint';
    }
  }

  function runLiveScanSimulation() {
    clearReplayTimers();
    const endMode = currentConsoleMode;

    consoleGlobalPill.textContent = 'EXÉCUTION…';
    consoleGlobalPill.className = 'soc-live-pill is-scanning';

    probeDesktopCard.classList.remove('is-error');
    probeMobileCard.classList.remove('is-error');

    probeDesktopTime.textContent = '…';
    probeDesktopTime.className = 'probe-timing';
    probeDesktopFlow.innerHTML = '<span class="flow-step">Test Desktop 1920×1080 en cours…</span>';

    probeMobileTime.textContent = 'En attente';
    probeMobileTime.className = 'probe-timing';
    probeMobileFlow.innerHTML = '<span class="flow-step">Profil iPhone 13 en file…</span>';

    consoleLogText.textContent = 'Étape 1/3 : Navigation Desktop & ajout au panier…';

    replayTimers.push(
      setTimeout(() => {
        probeDesktopTime.textContent = '2.4s';
        probeDesktopFlow.innerHTML =
          '<span class="flow-step flow-step-ok">Ajout panier OK</span>' +
          '<span class="flow-arrow" aria-hidden="true">→</span>' +
          '<span class="flow-step flow-step-ok">Checkout atteint (Stripe)</span>';

        probeMobileTime.textContent = '…';
        probeMobileFlow.innerHTML = '<span class="flow-step">Test iPhone 13 & fermeture CMP…</span>';
        consoleLogText.textContent = 'Étape 2/3 : Vérification du parcours Mobile (iPhone 13)…';
      }, 550)
    );

    replayTimers.push(
      setTimeout(() => {
        consoleLogText.textContent = 'Étape 3/3 : Contrôle SSL/TLS, en-têtes HTTP & fichiers…';
      }, 1050)
    );

    replayTimers.push(
      setTimeout(() => {
        renderConsoleState(endMode);
      }, 1550)
    );
  }

  if (btnConsoleOk && btnConsoleIncident && btnConsoleReplay) {
    btnConsoleOk.addEventListener('click', () => renderConsoleState('ok'));
    btnConsoleIncident.addEventListener('click', () => renderConsoleState('incident'));
    btnConsoleReplay.addEventListener('click', runLiveScanSimulation);
  }

  /* ==========================================================================
     3. Aperçu interactif du Rapport HTML CheckoutGuard
     ========================================================================== */
  const reportModeBtns = document.querySelectorAll('[data-report-mode]');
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
      reportFilename.textContent =
        'audit_maison-nordique_2026-12-03.html — Fichier HTML autonome';
      reportStatusPill.textContent = '✓ Tunnel & Surface Opérationnels';
      reportStatusPill.className = 'report-status-pill';
      reportAlertBanner.classList.remove('is-visible');

      rkpiScore.textContent = '95 / 100';
      rkpiScore.className = 'report-kpi-val is-ok';

      rkpiMobileStatus.textContent = 'VALIDÉ';
      rkpiMobileStatus.className = 'report-kpi-val is-ok';
      rkpiMobileSub.textContent = 'Temps parcours : 3.1s • 0 erreur JS';

      reportMobileBadge.textContent = 'PAIEMENT ATTEINT (3.1s)';
      reportMobileBadge.className = 'report-mini-badge';

      reportMobileStep3.className = '';
      reportMobileStep3.innerHTML =
        '<strong class="mono">PAIEMENT :</strong> Accès au formulaire mobile confirmé.';

      mobileBlockingOverlay.classList.remove('is-visible');

      reportMobileStamp.className = 'playwright-stamp';
      reportMobileStamp.textContent = 'Capture mobile validée';

      uptimeBarToday.className = 'uptime-bar';
      reportUptimeBadge.textContent = '99.8 % Uptime';
      reportUptimeBadge.className = 'report-mini-badge';

      reportIncidentLogSummary.textContent =
        'Journal sur 30j : aucun blocage critique de tunnel enregistré.';
    } else {
      reportFilename.textContent =
        'alerte_maison-nordique_2026-12-03.html — Pièce jointe d’alerte';
      reportStatusPill.textContent = '✕ Alerte Critique Détectée';
      reportStatusPill.className = 'report-status-pill is-crit';
      reportAlertBanner.classList.add('is-visible');

      rkpiScore.textContent = '82 / 100';
      rkpiScore.className = 'report-kpi-val is-warn';

      rkpiMobileStatus.textContent = 'BLOQUÉ';
      rkpiMobileStatus.className = 'report-kpi-val is-crit';
      rkpiMobileSub.textContent = 'Temps parcours : 8.4s • 1 erreur JS';

      reportMobileBadge.textContent = 'ÉCHEC PARCOURS (8.4s)';
      reportMobileBadge.className = 'report-mini-badge is-crit';

      reportMobileStep3.className = 'is-failed';
      reportMobileStep3.innerHTML =
        '<strong class="mono">ÉCHEC :</strong> Bouton « Valider et payer » recouvert par une modale.';

      mobileBlockingOverlay.classList.add('is-visible');

      reportMobileStamp.className = 'playwright-stamp is-crit';
      reportMobileStamp.textContent = 'Capture de l’erreur jointe à l’alerte';

      uptimeBarToday.className = 'uptime-bar is-crit';
      reportUptimeBadge.textContent = 'Incident actif';
      reportUptimeBadge.className = 'report-mini-badge is-crit';

      reportIncidentLogSummary.textContent =
        'Journal sur 30j : 1 incident critique détecté aujourd’hui (tunnel iPhone 13 bloqué).';
    }
  }

  reportModeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      setReportPreviewMode(btn.getAttribute('data-report-mode'));
    });
  });

  /* ==========================================================================
     4. Accordéon FAQ Accessible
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

  /* ==========================================================================
     5. Validation du Formulaire d'Audit Gratuit
     ========================================================================== */
  const auditForm = document.getElementById('audit-form');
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
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(trimmed)) {
      return {
        valid: false,
        message: 'Veuillez saisir une adresse e-mail valide (ex. prenom@entreprise.fr).'
      };
    }
    return { valid: true, normalized: trimmed };
  }

  if (shopUrlInput) {
    shopUrlInput.addEventListener('input', () => {
      shopUrlInput.classList.remove('is-invalid');
      shopUrlError.textContent = '';
    });
  }

  if (workEmailInput) {
    workEmailInput.addEventListener('input', () => {
      workEmailInput.classList.remove('is-invalid');
      workEmailError.textContent = '';
    });
  }

  if (auditForm) {
    auditForm.addEventListener('submit', (event) => {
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

      confirmUrl.textContent = urlCheck.normalized;
      confirmEmail.textContent = emailCheck.normalized;

      auditForm.style.display = 'none';
      auditSuccess.classList.add('is-visible');
    });
  }

  if (resetAuditBtn && auditForm && auditSuccess) {
    resetAuditBtn.addEventListener('click', () => {
      auditForm.reset();
      auditSuccess.classList.remove('is-visible');
      auditForm.style.display = 'block';
      shopUrlInput.focus();
    });
  }
})();
