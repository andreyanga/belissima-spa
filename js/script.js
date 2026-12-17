/**
 * Belíssima Spa - Landing Page Interactions
 * ---------------------------------------------------------------
 * CONFIGURAÇÃO (alterar antes de publicar):
 * 1. WHATSAPP_NUMBER: número da profissional no formato internacional (sem +).
 * 2. GOOGLE_APPS_SCRIPT_URL: URL do Web App do Apps Script (para guardar em Sheets).
 *    Se ficar vazio, o formulário abre o WhatsApp com os dados preenchidos.
 *
 * O Google Apps Script deve aceitar POST com JSON e devolver:
 * { "ok": true, "message": "Pedido registado" }
 *
 * Estrutura esperada no Sheets (1ª linha = cabeçalhos):
 * dataHora | nome | telefone | servico | dataPretendida | horaPretendida | observacoes | estado | origem
 */
(function () {
  'use strict';

  // ===== CONFIG =====
  const WHATSAPP_NUMBER = '244936468635'; // Número da imagem: 936 468 635
  const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxI74D6L7-ejGmkTZzAr2ZYTn9f-kAQqJIIQQ-3-863_ip3ka6WPQbalvySgOSWMbIwRA/exec';
  // ==================

  const header = document.getElementById('header');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const backToTop = document.getElementById('backToTop');
  const bookingForm = document.getElementById('bookingForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBookingBtn');

  // Update WhatsApp links with configured number
  function syncWhatsappLinks() {
    const number = WHATSAPP_NUMBER || '244936468635';
    const genericMessage = encodeURIComponent('Olá! Gostaria de saber mais sobre os serviços da Belíssima Spa.');

    const ids = ['heroWhatsapp', 'whatsappFloat'];
    ids.forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.href = 'https://wa.me/' + number + '?text=' + genericMessage;
    });

    const contactLink = document.getElementById('contactWhatsappLink');
    if (contactLink) {
      contactLink.href = 'https://wa.me/' + number;
      contactLink.textContent = '+' + formatPhone(number);
    }

    const footerWhatsapp = document.getElementById('footerWhatsapp');
    if (footerWhatsapp) footerWhatsapp.href = 'https://wa.me/' + number;

    const footerText = document.getElementById('footerWhatsappText');
    if (footerText) {
      footerText.href = 'https://wa.me/' + number;
      footerText.textContent = '+' + formatPhone(number);
    }
  }

  function formatPhone(raw) {
    const digits = String(raw).replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('244')) {
      return '244 ' + digits.slice(3, 5) + ' ' + digits.slice(5, 8) + ' ' + digits.slice(8, 10) + ' ' + digits.slice(10);
    }
    return digits;
  }

  // Header scroll state
  function handleHeaderScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // Mobile navigation
  function setNav(open) {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle('open', open);
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('nav-open', open);
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!navMenu.classList.contains('open'));
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () { setNav(false); });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
      setNav(false);
      navToggle.focus();
    }
  });

  let resizeTimer;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (window.innerWidth > 980) setNav(false);
    }, 100);
  });

  // Smooth scroll with header offset
  function getHeaderOffset() {
    return header ? header.offsetHeight + 20 : 100;
  }

  const pricingTabs = document.querySelectorAll('.pricing-tab');
  const priceGroups = document.querySelectorAll('.price-group');

  function activatePriceCategory(category) {
    if (!category) return;
    pricingTabs.forEach(function (tab) {
      const active = tab.dataset.filter === category;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    priceGroups.forEach(function (group) {
      group.hidden = group.dataset.category !== category;
    });
  }

  pricingTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activatePriceCategory(tab.dataset.filter);
    });
  });

  document.querySelectorAll('[data-filter-link]').forEach(function (link) {
    link.addEventListener('click', function () {
      activatePriceCategory(link.dataset.filterLink);
    });
  });

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
      window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
      history.pushState(null, '', targetId);
    });
  });

  // Back to top
  function handleBackToTop() {
    if (!backToTop) return;
    backToTop.classList.toggle('visible', window.scrollY > 600);
  }
  window.addEventListener('scroll', handleBackToTop, { passive: true });
  handleBackToTop();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Form helpers
  function showFeedback(message, type) {
    if (!formFeedback) return;
    formFeedback.textContent = message;
    formFeedback.className = 'form-feedback show ' + type;
  }

  function clearFeedback() {
    if (!formFeedback) return;
    formFeedback.textContent = '';
    formFeedback.className = 'form-feedback';
  }

  function setLoading(loading) {
    if (!submitBtn) return;
    submitBtn.disabled = loading;
    const label = submitBtn.querySelector('.btn-label');
    if (label) label.textContent = loading ? 'A enviar pedido...' : 'Pedir agendamento';
  }

  function normalizePhone(value) {
    return String(value).replace(/[\s\-().]/g, '');
  }

  function buildWhatsappMessage(data) {
    return [
      'Olá, Belíssima Spa! Gostaria de pedir um agendamento.',
      '',
      'Nome: ' + data.nome,
      'Telefone: ' + data.telefone,
      'Serviço: ' + data.servico,
      'Data pretendida: ' + data.data,
      'Horário pretendido: ' + data.hora,
      data.observacoes ? 'Observações: ' + data.observacoes : null,
      '',
      'Aguardo confirmação de disponibilidade. Obrigada!'
    ].filter(Boolean).join('\n');
  }

  function openWhatsapp(data) {
    const number = WHATSAPP_NUMBER || '244936468635';
    const url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(buildWhatsappMessage(data));
    window.open(url, '_blank', 'noopener');
  }

  // Form submit -> Apps Script (Google Sheets) with WhatsApp fallback
  if (bookingForm) {
    bookingForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearFeedback();

      const formData = new FormData(bookingForm);
      const data = {
        nome: String(formData.get('name') || '').trim(),
        telefone: String(formData.get('phone') || '').trim(),
        servico: String(formData.get('service') || '').trim(),
        data: String(formData.get('date') || '').trim(),
        hora: String(formData.get('time') || '').trim(),
        observacoes: String(formData.get('notes') || '').trim()
      };

      if (!data.nome) {
        showFeedback('Por favor, informe o seu nome.', 'error');
        bookingForm.querySelector('#name').focus();
        return;
      }

      if (!data.telefone) {
        showFeedback('Por favor, informe o telefone / WhatsApp.', 'error');
        bookingForm.querySelector('#phone').focus();
        return;
      }

      const phoneClean = normalizePhone(data.telefone);
      if (!/^\+?\d{9,15}$/.test(phoneClean)) {
        showFeedback('Por favor, informe um número de telefone válido.', 'error');
        bookingForm.querySelector('#phone').focus();
        return;
      }

      if (!data.servico) {
        showFeedback('Por favor, selecione um serviço.', 'error');
        bookingForm.querySelector('#service').focus();
        return;
      }

      if (!data.data) {
        showFeedback('Por favor, escolha a data pretendida.', 'error');
        bookingForm.querySelector('#date').focus();
        return;
      }

      if (!data.hora) {
        showFeedback('Por favor, escolha o horário pretendido.', 'error');
        bookingForm.querySelector('#time').focus();
        return;
      }

      // Evitar datas passadas
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const chosen = new Date(data.data + 'T00:00:00');
      if (chosen < today) {
        showFeedback('A data escolhida já passou. Escolha uma data futura.', 'error');
        bookingForm.querySelector('#date').focus();
        return;
      }

      const payload = {
        dataHora: new Date().toISOString(),
        nome: data.nome,
        telefone: data.telefone,
        servico: data.servico,
        dataPretendida: data.data,
        horaPretendida: data.hora,
        observacoes: data.observacoes,
        estado: 'Pendente',
        origem: 'Landing Page'
      };

      // Sem backend configurado: abre o WhatsApp com os dados preenchidos
      if (!GOOGLE_APPS_SCRIPT_URL) {
        showFeedback('O seu pedido está pronto! Vamos abrir o WhatsApp para enviar os dados e confirmar a disponibilidade.', 'success');
        setTimeout(function () { openWhatsapp(data); }, 700);
        bookingForm.reset();
        return;
      }

      // Com Apps Script configurado: envia via fetch e guarda no Sheets
      setLoading(true);
      try {
        // text/plain evita preflight CORS no Apps Script (application/json pode falhar no browser)
        const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
          redirect: 'follow'
        });

        if (!response.ok) {
          throw new Error('Falha na comunicação com o servidor: ' + response.status);
        }

        let result = null;
        try {
          result = await response.json();
        } catch (jsonError) {
          result = null;
        }

        if (result && result.ok === false) {
          throw new Error(result.message || 'Não foi possível registar o pedido.');
        }

        showFeedback('Pedido enviado com sucesso! Entraremos em contacto para confirmar a disponibilidade.', 'success');
        bookingForm.reset();
      } catch (error) {
        showFeedback('Não foi possível enviar o pedido agora. Vamos abrir o WhatsApp para concluir o agendamento.', 'error');
        setTimeout(function () { openWhatsapp(data); }, 900);
      } finally {
        setLoading(false);
      }
    });
  }

  // Reveal on scroll
  function initReveal() {
    const targets = document.querySelectorAll(
      '.service-card, .feature-item, .gallery-item, .price-group, .about-visual, .about-content, .contact-info, .contact-form-wrap, .location-card, .location-map-wrap, .footer-brand'
    );

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    targets.forEach(function (el) { el.classList.add('reveal'); });

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

    targets.forEach(function (el) { observer.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReveal);
  } else {
    initReveal();
  }

  // Set minimum date for booking input
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = yyyy + '-' + mm + '-' + dd;
  }

  syncWhatsappLinks();
})();
