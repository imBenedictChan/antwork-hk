/* ==========================================================================
   Antwork.hk — Futuristic HUD Interactions, Hex Lattice & Telemetry
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Ambient Interactive Hexagonal Lattice Background (Echoing the Hex Ant Logo) */
  const canvas = document.getElementById('hex-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointer = { x: -9999, y: -9999 };
    let rafId = null;

    const hexRadius = 34;
    const hexWidth = Math.sqrt(3) * hexRadius;
    const hexVert = 1.5 * hexRadius;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGrid(0);
    }

    function drawHex(cx, cy, r) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    function drawGrid(time) {
      ctx.clearRect(0, 0, width, height);
      const cols = Math.ceil(width / hexWidth) + 2;
      const rows = Math.ceil(height / hexVert) + 2;

      for (let row = -1; row < rows; row++) {
        for (let col = -1; col < cols; col++) {
          const cx = col * hexWidth + (row % 2 ? hexWidth / 2 : 0);
          const cy = row * hexVert;

          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          const influence = Math.max(0, 1 - dist / 240);

          // Subtle ambient wave ripple
          const wave = prefersReducedMotion
            ? 0
            : (Math.sin(cx * 0.008 + cy * 0.006 - time * 0.0009) + 1) * 0.5;

          const baseAlpha = 0.032 + wave * 0.022;
          const activeAlpha = influence * 0.34;

          drawHex(cx, cy, hexRadius - 1.5);
          if (influence > 0.05) {
            ctx.strokeStyle = `rgba(0, 229, 255, ${(baseAlpha + activeAlpha).toFixed(3)})`;
            ctx.lineWidth = 1 + influence * 0.7;
            ctx.fillStyle = `rgba(0, 229, 255, ${(influence * 0.05).toFixed(3)})`;
            ctx.fill();
          } else {
            ctx.strokeStyle = `rgba(229, 229, 229, ${baseAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
          }
          ctx.stroke();
        }
      }
    }

    function loop(ts) {
      drawGrid(ts);
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener(
      'pointermove',
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        if (prefersReducedMotion) drawGrid(0);
      },
      { passive: true }
    );
    window.addEventListener(
      'pointerleave',
      () => {
        pointer.x = -9999;
        pointer.y = -9999;
      },
      { passive: true }
    );

    resize();
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(loop);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          rafId = requestAnimationFrame(loop);
        }
      });
    }
  }

  /* 2. Pointer Spotlight Tracking on Glass Cards */
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener(
      'pointermove',
      (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      },
      { passive: true }
    );
  });

  /* 3. Live Hong Kong Digital Clock (UTC+8) */
  const clockEl = document.getElementById('hkt-clock');
  function updateHKTClock() {
    if (!clockEl) return;
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Hong_Kong',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      clockEl.textContent = `HKT ${formatter.format(new Date())} · UTC+8`;
    } catch {
      clockEl.textContent = 'HKT · UTC+8';
    }
  }
  updateHKTClock();
  setInterval(updateHKTClock, 1000);

  /* 4. Subtle Live RF Telemetry Readout */
  const rssiEl = document.getElementById('tele-rssi');
  const rateEl = document.getElementById('tele-rate');
  const pingEl = document.getElementById('tele-ping');

  if (!prefersReducedMotion && rssiEl && rateEl && pingEl) {
    setInterval(() => {
      const rssi = (-42.8 + Math.random() * 1.4).toFixed(1);
      const rate = (99.2 + Math.random() * 0.6).toFixed(1);
      const ping = Math.round(16 + Math.random() * 5);
      rssiEl.textContent = `${rssi} dBm`;
      rateEl.textContent = `${rate}%`;
      pingEl.textContent = `${ping} ms`;
    }, 2400);
  }

  /* 5. Mobile Navigation Drawer */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  if (menuToggle && mobileNav) {
    const closeMobileNav = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileNav.hidden) closeMobileNav();
    });
  }

  /* 6. Interactive Signal Topology Inspector */
  const layers = {
    rfid: {
      heading: 'UHF / HF / NFC Physical Layer',
      desc: 'Tag inlay matching, circular vs. linear antenna tuning, RSSI thresholding, and RF shielding for metal & liquid environments.',
    },
    edge: {
      heading: 'Resilient Edge IoT Gateway',
      desc: 'Local tag de-duplication, directional read filtering, ESP32/STM32 sensor aggregation, and offline store-and-forward buffering.',
    },
    cloud: {
      heading: 'Cloud Telemetry & ERP Integration',
      desc: 'Low-latency MQTT / REST event streams, WMS/ERP webhook synchronization, device health monitoring, and actionable dashboards.',
    },
  };

  const tabs = document.querySelectorAll('.inspector-tab');
  const svgNodes = document.querySelectorAll('.svg-node[data-node]');
  const inspectorBody = document.getElementById('inspector-body');

  function activateLayer(key) {
    const data = layers[key];
    if (!data || !inspectorBody) return;

    tabs.forEach((tab) => {
      const active = tab.dataset.layer === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    svgNodes.forEach((node) => {
      node.classList.toggle('is-active', node.dataset.node === key);
    });

    inspectorBody.innerHTML = `
      <p class="inspector-heading">${data.heading}</p>
      <p class="inspector-desc">${data.desc}</p>
    `;
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateLayer(tab.dataset.layer));
  });

  svgNodes.forEach((node) => {
    node.addEventListener('click', () => activateLayer(node.dataset.node));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateLayer(node.dataset.node);
      }
    });
  });

  /* 7. Case Study Technical Dossier Modal */
  const projects = {
    portal: {
      index: 'CASE // 01',
      category: 'UHF RFID · Logistics',
      title: 'Smart Warehouse UHF RFID Portal',
      topic: 'RFID System Engineering',
      image: 'assets/field-warehouse-rfid.jpg',
      alt: 'UHF RFID portal gate in logistics dock bay',
      environment: 'High-throughput 3PL distribution dock with adjacent metal racking and dense mixed-SKU pallet staging.',
      challenge:
        'High-velocity dispatch lanes suffered from manual barcode bottlenecks and stray reads from adjacent staging pallets stacked next to dock doors.',
      approach:
        'Designed a 4-antenna circularly polarized UHF portal (HK 920–925 MHz) paired with photoelectric trigger gates and an edge-level RSSI + phase-angle filter to isolate inbound/outbound pallet direction.',
      outcome:
        'Achieved 99.4% read accuracy across mixed-SKU cartons at normal forklift speed and eliminated manual dock-side scanning.',
      stack: ['UHF 920–925 MHz HK', 'EPC Gen2v2', 'LLRP', 'Phase/RSSI Filtering', 'WMS REST API'],
    },
    coldchain: {
      index: 'CASE // 02',
      category: 'IoT · Edge & Cloud',
      title: 'Cold-Chain IoT Telemetry Network',
      topic: 'IoT Architecture & Prototyping',
      image: 'assets/field-coldchain-iot.jpg',
      alt: 'Wireless IoT environmental sensor mounted in cold storage aisle',
      environment: 'Multi-zone refrigerated storage (-20°C to +8°C) with stainless-steel racking and insulated doors that attenuate standard Wi-Fi.',
      challenge:
        'Temperature-sensitive shipments relied on manual USB logger downloads after delivery, delaying excursion detection and creating heavy compliance paperwork.',
      approach:
        'Architected ultra-low-power BLE & LoRaWAN (AS923) sensor nodes reporting to ruggedized DIN-rail edge gateways with local flash buffering and TLS-secured MQTT pipelines.',
      outcome:
        'Cut compliance reporting overhead by 60% and enabled sub-minute excursion alerts across transit hubs and cold storage rooms.',
      stack: ['BLE 5.0', 'LoRaWAN AS923', 'IP67 -30°C Nodes', 'MQTT / TLS 1.3', 'HACCP Alert Dashboard'],
    },
    rfaudit: {
      index: 'CASE // 03',
      category: 'Consulting · RF Audit',
      title: 'Multi-Site Retail RF Audit & Re-Architecture',
      topic: 'RF Site Survey & Feasibility PoC',
      image: 'assets/field-retail-asset.jpg',
      alt: 'Operator using handheld UHF RFID reader in modern stockroom',
      environment: 'High-density urban retail backrooms and display floors with metallic fixtures and tight adjacent stock zones.',
      challenge:
        'A multi-store retail RFID pilot experienced false inventory counts caused by metallic shelving reflections and mismatched high-gain reader configurations.',
      approach:
        'Conducted on-site spectrum & read-zone mapping, switched to tuned on-metal/compact inlays where needed, and simplified the reader & handheld workflow with standardized power profiles.',
      outcome:
        'Resolved cross-zone stray reads and reduced per-store hardware BOM by 28% with a repeatable rollout playbook.',
      stack: ['On-Site RF Survey', 'Spectrum Audit', 'Inlay Benchmarking', 'BOM Optimization', 'Rollout SOP'],
    },
  };

  const modal = document.getElementById('project-modal');
  const modalIndex = document.getElementById('modal-index');
  const modalCategory = document.getElementById('modal-category');
  const modalBanner = document.getElementById('modal-banner');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalClose = document.getElementById('modal-close');
  const modalCta = document.getElementById('modal-cta');
  let lastFocused = null;
  let activeProjectTopic = null;

  function openModal(projectKey) {
    const project = projects[projectKey];
    if (!project || !modal) return;

    lastFocused = document.activeElement;
    activeProjectTopic = project.topic;

    modalIndex.textContent = project.index;
    modalCategory.textContent = project.category;
    if (modalBanner) {
      modalBanner.innerHTML = `<img src="${project.image}" alt="${project.alt}" />`;
    }
    modalTitle.textContent = project.title;
    modalBody.innerHTML = `
      <div class="modal-section">
        <h4>Site Environment</h4>
        <p>${project.environment}</p>
      </div>
      <div class="modal-section">
        <h4>The Challenge</h4>
        <p>${project.challenge}</p>
      </div>
      <div class="modal-section">
        <h4>Engineering Approach</h4>
        <p>${project.approach}</p>
      </div>
      <div class="modal-section">
        <h4>Measured Outcome</h4>
        <p>${project.outcome}</p>
      </div>
      <div class="modal-section">
        <h4>Hardware &amp; Protocol Stack</h4>
        <div class="modal-stack">
          ${project.stack.map((item) => `<span>${item}</span>`).join('')}
        </div>
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('.work-card[data-project]').forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.project));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card.dataset.project);
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) closeModal();
  });

  if (modalCta) {
    modalCta.addEventListener('click', () => {
      if (activeProjectTopic) {
        const matchingRadio = document.querySelector(
          `input[name="topic"][value="${activeProjectTopic}"]`
        );
        if (matchingRadio) matchingRadio.checked = true;
      }
      closeModal();
    });
  }

  /* 8. Toast Helper & Copy Email */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2800);
  }

  const copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'info.address@antwork.hk';
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = 'Copied';
        showToast(`COPIED // ${email}`);
        setTimeout(() => {
          copyBtn.textContent = 'Copy';
        }, 1800);
      } catch {
        showToast(`EMAIL // ${email}`);
      }
    });
  }

  /* 9. Contact Form -> Direct Web3Forms Submission */
  const form = document.getElementById('project-form');
  const formStatus = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const topic = form.elements.topic.value;
      const brief = form.elements.brief.value.trim();
      const accessKey = form.elements.access_key ? form.elements.access_key.value : '';
      const botcheck = form.elements.botcheck ? form.elements.botcheck.checked : false;

      if (botcheck) {
        return;
      }

      if (!name || !email || !brief) {
        if (formStatus) {
          formStatus.textContent = 'Please fill in your name, email, and a short project brief.';
        }
        showToast('COMPLETE REQUIRED FIELDS');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formStatus) {
          formStatus.textContent = 'Please enter a valid work email address.';
        }
        showToast('INVALID EMAIL FORMAT');
        return;
      }

      const btnLabel = submitBtn ? submitBtn.querySelector('span') : null;
      if (submitBtn) submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = 'Transmitting...';
      if (formStatus) formStatus.textContent = 'Sending your inquiry directly to info.address@antwork.hk...';

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: accessKey,
            subject: `[Antwork.hk] ${topic} — ${name}`,
            from_name: 'Antwork.hk Website',
            replyto: email,
            name,
            email,
            focus_area: topic,
            message: brief,
          }),
        });

        const result = await response.json();
        if (response.ok && result.success) {
          form.reset();
          if (formStatus) {
            formStatus.textContent =
              'Inquiry received — thank you. Our engineering team will reply within 1 business day.';
          }
          showToast('INQUIRY SENT // info.address@antwork.hk');
        } else {
          throw new Error(result.message || 'Submission failed');
        }
      } catch {
        if (formStatus) {
          formStatus.textContent =
            'Could not send automatically. Please email info.address@antwork.hk directly.';
        }
        showToast('SEND FAILED — EMAIL info.address@antwork.hk');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = 'Send Project Inquiry';
      }
    });
  }

  /* 10. Scroll Reveal */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();
