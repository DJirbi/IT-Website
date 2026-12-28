/**
 * David Jirbi — Interactive Lead Funnel, Product Pre-Selection & Navigation
 */
(function () {
    'use strict';

    const CONTACT_EMAIL = '1daoud28@gmail.com';
    const WHATSAPP_NUMBER = '491787604095';

    // -------------------------------------------------------------------------
    // 1. Mobile Navigation Drawer
    // -------------------------------------------------------------------------
    const menuToggle = document.querySelector('[data-menu-toggle]');
    const mainNav = document.querySelector('[data-main-nav]');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', function () {
            const isOpen = mainNav.classList.toggle('open');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });

        mainNav.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                mainNav.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && mainNav.classList.contains('open')) {
                mainNav.classList.remove('open');
                menuToggle.setAttribute('aria-expanded', 'false');
                menuToggle.focus();
            }
        });
    }

    // -------------------------------------------------------------------------
    // 2. Multi-Step Guided Lead Funnel (#projekt-konfigurator)
    // -------------------------------------------------------------------------
    const funnelForm = document.getElementById('leadFunnelForm');
    if (funnelForm) {
        const panels = Array.from(funnelForm.querySelectorAll('[data-step-panel]'));
        const indicators = Array.from(document.querySelectorAll('[data-step-indicator]'));
        const summaryTarget = document.querySelectorAll('[data-funnel-summary]');
        const statusBox = document.getElementById('funnelStatus');
        const successBox = document.getElementById('funnelSuccess');
        const submitBtn = document.getElementById('funnelSubmitBtn');
        let currentStep = 1;

        function getCheckedValue(name, fallback) {
            const el = funnelForm.querySelector('input[name="' + name + '"]:checked');
            return el ? el.value : fallback;
        }

        function updateSummary() {
            const product = getCheckedValue('product', 'Noch offen / Beratung');
            const scope = getCheckedValue('scope', 'Neues Projekt');
            const timeline = getCheckedValue('timeline', 'Flexibel');
            const budget = getCheckedValue('budget', 'Nach Absprache');
            const text = product + ' · ' + scope + ' · ' + timeline + ' (' + budget + ')';
            summaryTarget.forEach(function (el) {
                el.textContent = text;
            });
        }

        function goToStep(stepNumber) {
            currentStep = Math.max(1, Math.min(panels.length, stepNumber));
            panels.forEach(function (panel) {
                const step = Number(panel.getAttribute('data-step-panel'));
                panel.classList.toggle('active', step === currentStep);
            });

            indicators.forEach(function (ind) {
                const step = Number(ind.getAttribute('data-step-indicator'));
                ind.classList.toggle('active', step === currentStep);
                ind.classList.toggle('completed', step < currentStep);
            });

            updateSummary();
        }

        // Next / Prev step buttons
        funnelForm.querySelectorAll('[data-next-step]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const target = Number(btn.getAttribute('data-next-step'));
                goToStep(target);
            });
        });

        funnelForm.querySelectorAll('[data-prev-step]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const target = Number(btn.getAttribute('data-prev-step'));
                goToStep(target);
            });
        });

        // Update summary whenever radio options change
        funnelForm.querySelectorAll('input[type="radio"]').forEach(function (radio) {
            radio.addEventListener('change', updateSummary);
        });

        // Pre-select product from Hero Quick-Finder or Product Cards
        function selectProductAndScroll(productValue, targetStep) {
            const matchingRadio = funnelForm.querySelector(
                'input[name="product"][value="' + CSS.escape(productValue) + '"]'
            );
            if (matchingRadio) {
                matchingRadio.checked = true;
            }
            goToStep(targetStep || 2);

            const section = document.getElementById('projekt-konfigurator');
            if (section) {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }

        document.querySelectorAll('[data-select-product]').forEach(function (trigger) {
            trigger.addEventListener('click', function (e) {
                const productValue = trigger.getAttribute('data-select-product');
                const stepAttr = Number(trigger.getAttribute('data-target-step')) || 2;
                if (productValue) {
                    e.preventDefault();
                    selectProductAndScroll(productValue, stepAttr);
                }
            });
        });

        // Support deep-link query param ?produkt=... from subpages
        const urlParams = new URLSearchParams(window.location.search);
        const preselected = urlParams.get('produkt');
        if (preselected) {
            const matchingRadio = funnelForm.querySelector(
                'input[name="product"][value="' + CSS.escape(preselected) + '"]'
            );
            if (matchingRadio) {
                matchingRadio.checked = true;
                goToStep(2);
            }
        } else {
            goToStep(1);
        }

        // Submit Lead Funnel
        funnelForm.addEventListener('submit', function (e) {
            e.preventDefault();
            submitLeadForm(funnelForm, statusBox, successBox, submitBtn, true);
        });
    }

    // -------------------------------------------------------------------------
    // 3. Standalone Contact Form (kontakt.html)
    // -------------------------------------------------------------------------
    const contactForm = document.getElementById('directContactForm');
    if (contactForm) {
        const contactStatus = document.getElementById('contactStatus');
        const contactSuccess = document.getElementById('contactSuccess');
        const contactSubmitBtn = document.getElementById('contactSubmitBtn');

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            submitLeadForm(contactForm, contactStatus, contactSuccess, contactSubmitBtn, false);
        });
    }

    // -------------------------------------------------------------------------
    // 4. Shared Lead Submission + Resilient Fallback Handler
    // -------------------------------------------------------------------------
    function setStatus(box, type, message) {
        if (!box) return;
        box.className = 'form-status ' + type;
        box.textContent = message;
    }

    function buildStructuredMessage(form, isFunnel) {
        const name = (form.querySelector('[name="name"]') || {}).value || '';
        const email = (form.querySelector('[name="email"]') || {}).value || '';
        const phone = (form.querySelector('[name="phone"]') || {}).value || 'Nicht angegeben';
        const notes = (form.querySelector('[name="message"]') || {}).value || 'Keine weiteren Angaben';

        if (!isFunnel) {
            const topic = (form.querySelector('[name="product"]') || {}).value || 'Allgemeine Anfrage';
            return [
                'Neue Projektanfrage über Kontaktformular',
                '----------------------------------------',
                'Thema / Produkt: ' + topic,
                'Name: ' + name.trim(),
                'E-Mail: ' + email.trim(),
                'Telefon: ' + phone.trim(),
                '',
                'Nachricht:',
                notes.trim()
            ].join('\n');
        }

        const productEl = form.querySelector('input[name="product"]:checked');
        const scopeEl = form.querySelector('input[name="scope"]:checked');
        const timelineEl = form.querySelector('input[name="timeline"]:checked');
        const budgetEl = form.querySelector('input[name="budget"]:checked');

        return [
            'Neue qualifizierte Projektanfrage (Lead-Konfigurator)',
            '----------------------------------------------------',
            'Gewünschtes Produkt: ' + (productEl ? productEl.value : 'Beratung'),
            'Ausgangslage: ' + (scopeEl ? scopeEl.value : 'Neues Projekt'),
            'Zeitrahmen: ' + (timelineEl ? timelineEl.value : 'Flexibel'),
            'Budget-Orientierung: ' + (budgetEl ? budgetEl.value : 'Nach Absprache'),
            '',
            'Kontaktdaten:',
            'Name: ' + name.trim(),
            'E-Mail: ' + email.trim(),
            'Telefon: ' + phone.trim(),
            '',
            'Projektbeschreibung:',
            notes.trim()
        ].join('\n');
    }

    async function submitLeadForm(form, statusBox, successBox, submitBtn, isFunnel) {
        const nameInput = form.querySelector('[name="name"]');
        const emailInput = form.querySelector('[name="email"]');
        const privacyInput = form.querySelector('[name="privacy"]');

        if (!nameInput || nameInput.value.trim().length < 2) {
            setStatus(statusBox, 'error', 'Bitte geben Sie Ihren Namen ein.');
            if (nameInput) nameInput.focus();
            return;
        }

        const emailVal = emailInput ? emailInput.value.trim() : '';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            setStatus(statusBox, 'error', 'Bitte geben Sie eine gültige E-Mail-Adresse ein.');
            if (emailInput) emailInput.focus();
            return;
        }

        if (privacyInput && !privacyInput.checked) {
            setStatus(statusBox, 'error', 'Bitte bestätigen Sie die Datenschutzerklärung, damit wir Sie kontaktieren dürfen.');
            privacyInput.focus();
            return;
        }

        setStatus(statusBox, '', '');
        if (statusBox) statusBox.style.display = 'none';

        const originalBtnText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Anfrage wird übermittelt ...';
        }

        const structuredSummary = buildStructuredMessage(form, isFunnel);
        const formData = new FormData(form);
        formData.set('structured_summary', structuredSummary);

        let backendDelivered = false;

        try {
            if (window.location.protocol !== 'file:') {
                const response = await fetch('send_email.php', {
                    method: 'POST',
                    headers: { 'Accept': 'application/json' },
                    body: formData
                });
                const contentType = response.headers.get('content-type') || '';
                if (response.ok && contentType.includes('application/json')) {
                    const data = await response.json();
                    if (data && data.ok) {
                        backendDelivered = true;
                    }
                }
            }
        } catch (err) {
            backendDelivered = false;
        }

        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
        }

        renderLeadSuccess(form, successBox, structuredSummary, backendDelivered);
    }

    function renderLeadSuccess(form, successBox, summaryText, backendDelivered) {
        if (!successBox) return;

        form.style.display = 'none';
        successBox.style.display = 'block';

        const titleEl = successBox.querySelector('[data-success-title]');
        const msgEl = successBox.querySelector('[data-success-message]');
        const mailtoEl = successBox.querySelector('[data-mailto-link]');
        const waEl = successBox.querySelector('[data-whatsapp-link]');
        const copyBtn = successBox.querySelector('[data-copy-summary]');
        const previewEl = successBox.querySelector('[data-summary-preview]');

        const mailSubject = encodeURIComponent('Projektanfrage an David Jirbi');
        const mailBody = encodeURIComponent(summaryText);
        const mailtoHref = 'mailto:' + CONTACT_EMAIL + '?subject=' + mailSubject + '&body=' + mailBody;
        const waHref = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + mailBody;

        if (titleEl) {
            titleEl.textContent = backendDelivered
                ? 'Vielen Dank! Ihre Projektanfrage ist eingegangen.'
                : 'Ihre Anfrage ist vorbereitet — jetzt direkt absenden oder sofort starten';
        }

        if (msgEl) {
            msgEl.textContent = backendDelivered
                ? 'David Jirbi prüft Ihre Angaben und meldet sich innerhalb von 24 Stunden persönlich bei Ihnen. Für besonders eilige Rückfragen können Sie auch direkt anrufen oder per WhatsApp schreiben.'
                : 'Hinweis: Auf diesem Vorschau-Server ist kein PHP-Mailversand aktiv. Klicken Sie unten auf „Per E-Mail absenden“ oder „Per WhatsApp senden“, um Ihre fertig strukturierte Anfrage in 1 Klick abzuschließen.';
        }

        if (mailtoEl) mailtoEl.setAttribute('href', mailtoHref);
        if (waEl) waEl.setAttribute('href', waHref);
        if (previewEl) previewEl.textContent = summaryText;

        if (copyBtn) {
            copyBtn.onclick = function () {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(summaryText).then(function () {
                        copyBtn.textContent = 'Kopiert ✓';
                        setTimeout(function () {
                            copyBtn.textContent = 'Anfrage kopieren';
                        }, 2200);
                    });
                }
            };
        }

        successBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
})();
