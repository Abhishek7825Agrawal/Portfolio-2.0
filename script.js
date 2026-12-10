(() => {
  /* Vercel Web Analytics (plain HTML/static site integration) */
  if (!/^(localhost|127\.0\.0\.1|192\.168\.)/.test(location.hostname)) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    const vaScript = document.createElement('script');
    vaScript.defer = true;
    vaScript.src = '/_vercel/insights/script.js';
    document.head.append(vaScript);
  }

  const body = document.body;
  const header = document.querySelector('.header');
  const nav = document.querySelector('#nav');
  const menuToggle = document.querySelector('.menu-toggle');

  if (nav && menuToggle) {
    body.classList.add('nav-ready');
    const closeMenu = ({returnFocus = false} = {}) => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
      if (returnFocus) menuToggle.focus();
    };
    menuToggle.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) closeMenu();
    });
    document.addEventListener('pointerdown', event => {
      if (menuToggle.getAttribute('aria-expanded') === 'true' && !header.contains(event.target)) closeMenu();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu({returnFocus: true});
      }
    });
    addEventListener('resize', () => {
      if (innerWidth > 850) closeMenu();
    }, {passive: true});
  }
  const progressBar = document.querySelector('.progress');
  const portrait = document.querySelector('.portrait-story');
  const profilePortraits = [...document.querySelectorAll('[data-photo-reveal]')];
  const projectScenes = [...document.querySelectorAll('.project-art')];
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;

  if (!prefersReducedMotion.matches) {
    const curtain = document.createElement('div');
    curtain.className = 'page-curtain is-entering';
    curtain.setAttribute('aria-hidden', 'true');
    body.append(curtain);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      curtain.classList.remove('is-entering');
      curtain.classList.add('is-leaving');
    }));
    addEventListener('pageshow', event => {
      if (event.persisted) {
        curtain.classList.remove('is-entering');
        curtain.classList.add('is-leaving');
      }
    });
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      const href = link.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      let nextUrl;
      try { nextUrl = new URL(link.href, location.href); } catch { return; }
      if (nextUrl.origin !== location.origin) return;
      if (nextUrl.pathname === location.pathname && nextUrl.search === location.search) return;
      event.preventDefault();
      curtain.classList.remove('is-leaving');
      curtain.classList.add('is-entering');
      setTimeout(() => { location.href = nextUrl.href; }, 380);
    });
  }

  const contactPortrait = document.querySelector('[data-contact-parallax]');
  const contactHero = contactPortrait?.closest('.contact-hero');
  if (contactPortrait && contactHero && finePointer && !prefersReducedMotion.matches) {
    let portraitFrame = 0;
    let pointerX = 0;
    let pointerY = 0;
    contactHero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const bounds = contactHero.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 12;
      pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 20;
      if (!portraitFrame) portraitFrame = requestAnimationFrame(() => {
        contactPortrait.style.setProperty('--portrait-x', `${pointerX}px`);
        contactPortrait.style.setProperty('--portrait-y', `${pointerY}px`);
        contactPortrait.style.setProperty('--portrait-tilt', `${pointerY * .3}deg`);
        contactPortrait.style.setProperty('--portrait-turn', `${pointerX * .24}deg`);
        portraitFrame = 0;
      });
    }, { passive: true });
    contactHero.addEventListener('pointerleave', () => {
      contactPortrait.style.setProperty('--portrait-x', '0px');
      contactPortrait.style.setProperty('--portrait-y', '0px');
      contactPortrait.style.setProperty('--portrait-tilt', '0deg');
      contactPortrait.style.setProperty('--portrait-turn', '0deg');
    }, { passive: true });
  }

  if (finePointer && !prefersReducedMotion.matches) {
    const cursor = document.createElement('span');
    cursor.className = 'cursor-follower';
    cursor.setAttribute('aria-hidden', 'true');
    body.append(cursor);
    let targetX = -40;
    let targetY = -40;
    let currentX = -40;
    let currentY = -40;
    let cursorLoop = 0;

    const tickCursor = () => {
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;
      cursor.style.setProperty('--cursor-x', `${currentX.toFixed(1)}px`);
      cursor.style.setProperty('--cursor-y', `${currentY.toFixed(1)}px`);
      if (Math.abs(targetX - currentX) > 0.2 || Math.abs(targetY - currentY) > 0.2) {
        cursorLoop = requestAnimationFrame(tickCursor);
      } else {
        cursorLoop = 0;
      }
    };

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!cursor.classList.contains('is-visible')) {
        currentX = targetX;
        currentY = targetY;
        cursor.classList.add('is-visible');
      }
      if (!cursorLoop) cursorLoop = requestAnimationFrame(tickCursor);
    }, {passive: true});
    document.addEventListener('pointerover', event => {
      if (event.target.closest('a,button,[role="button"]')) cursor.classList.add('is-active');
      if (event.target.closest('[data-companion]')) cursor.classList.add('is-companion');
    }, {passive: true});
    document.addEventListener('pointerout', event => {
      const from = event.target.closest('a,button,[role="button"]');
      const to = event.relatedTarget instanceof Element ? event.relatedTarget.closest('a,button,[role="button"]') : null;
      if (from && !to) cursor.classList.remove('is-active');
      const fromComp = event.target.closest('[data-companion]');
      const toComp = event.relatedTarget instanceof Element ? event.relatedTarget.closest('[data-companion]') : null;
      if (fromComp && !toComp) cursor.classList.remove('is-companion');
    }, {passive: true});
    addEventListener('blur', () => cursor.classList.remove('is-visible'));

    document.querySelectorAll('.button, .header-link, .companion-reset').forEach(button => {
      let frame = 0;
      let x = 0;
      let y = 0;
      button.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const bounds = button.getBoundingClientRect();
        x = Math.max(-7, Math.min(7, (event.clientX - bounds.left - bounds.width / 2) * .12));
        y = Math.max(-6, Math.min(6, (event.clientY - bounds.top - bounds.height / 2) * .14));
        if (!frame) frame = requestAnimationFrame(() => {
          button.style.setProperty('--mag-x', `${x}px`);
          button.style.setProperty('--mag-y', `${y}px`);
          frame = 0;
        });
      }, {passive: true});
      button.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        button.style.setProperty('--mag-x', '0px');
        button.style.setProperty('--mag-y', '0px');
      });
    });
  }

  const heroScene = document.querySelector('.hero-art');
  if (heroScene && finePointer && !prefersReducedMotion.matches) {
    const depthLayers = [...heroScene.querySelectorAll('[data-depth]')].map(layer => [layer, Number(layer.dataset.depth) || 0]);
    let targetSceneX = 0;
    let targetSceneY = 0;
    let sceneX = 0;
    let sceneY = 0;
    let sceneFrame = 0;
    const paintScene = () => {
      sceneX += (targetSceneX - sceneX) * 0.14;
      sceneY += (targetSceneY - sceneY) * 0.14;
      depthLayers.forEach(([layer, depth]) => {
        layer.style.setProperty('--depth-x', `${(sceneX * depth * 26).toFixed(1)}px`);
        layer.style.setProperty('--depth-y', `${(sceneY * depth * 22).toFixed(1)}px`);
      });
      if (Math.abs(targetSceneX - sceneX) > 0.005 || Math.abs(targetSceneY - sceneY) > 0.005) {
        sceneFrame = requestAnimationFrame(paintScene);
      } else {
        sceneFrame = 0;
      }
    };
    heroScene.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const bounds = heroScene.getBoundingClientRect();
      targetSceneX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
      targetSceneY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
      if (!sceneFrame) sceneFrame = requestAnimationFrame(paintScene);
    }, {passive: true});
    heroScene.addEventListener('pointerleave', () => {
      targetSceneX = 0;
      targetSceneY = 0;
      if (!sceneFrame) sceneFrame = requestAnimationFrame(paintScene);
    });
  }

  let ticking = false;
  const updateScroll = () => {
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    if (progressBar) progressBar.style.width = `${maxScroll > 0 ? scrollY / maxScroll * 100 : 0}%`;
    header?.classList.toggle('scrolled', scrollY > 18);

    if (portrait && !prefersReducedMotion.matches) {
      const travel = Math.max(1, portrait.offsetHeight - innerHeight);
      const amount = Math.max(0, Math.min(1, -portrait.getBoundingClientRect().top / travel));
      const frame = portrait.querySelector('.portrait-frame');
      const copy = portrait.querySelector('.portrait-copy');
      const mark = portrait.querySelector('.portrait-mark');
      const inset = 13 * (1 - amount);
      const radius = 170 * (1 - amount);
      if (frame) {
        frame.style.clipPath = `inset(${inset}% ${inset}% round ${radius}px)`;
        frame.style.transform = `translateY(${(1 - amount) * 22}px) scale(${.84 + amount * .16})`;
        frame.style.setProperty('--portrait-gray', String(Math.max(0, 1 - amount * 0.85).toFixed(2)));
      }
      if (copy) {
        copy.style.opacity = String(1 - amount * .78);
        copy.style.transform = `translateY(${-amount * 34}px)`;
      }
      if (mark) {
        mark.style.setProperty('--mark-shift', `${(-amount * 42).toFixed(1)}px`);
      }
    }

    if (!prefersReducedMotion.matches) {
      profilePortraits.forEach(profile => {
        const frame = profile.querySelector('.profile-photo-window');
        if (!frame) return;
        const bounds = profile.getBoundingClientRect();
        const travel = innerHeight + frame.offsetHeight * 2;
        const amount = Math.max(0, Math.min(1, (innerHeight - bounds.top) / travel));
        const inset = 20 * (1 - amount);
        frame.style.clipPath = `inset(${inset}% ${inset}% round ${210 * (1 - amount)}px)`;
        frame.style.transform = `translateY(${(1 - amount) * 28}px) scale(${.78 + amount * .22})`;
      });
      projectScenes.forEach(scene => {
        const bounds = scene.getBoundingClientRect();
        const distance = innerHeight / 2 - (bounds.top + bounds.height / 2);
        const shift = Math.max(-12, Math.min(12, distance * .018));
        scene.style.setProperty('--scroll-shift', `${shift}px`);
        scene.style.setProperty('--scroll-copy-shift', `${-shift * .35}px`);
      });
    }
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateScroll); ticking = true; }
  }, { passive: true });
  addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  const companion = document.querySelector('[data-companion]');
  if (companion) {
    const resetButton = companion.querySelector('.companion-reset');
    const triggerReaction = () => {
      companion.dataset.reacting = 'true';
      companion.dataset.state = 'happy';
      clearTimeout(companion.reactionTimer);
      companion.reactionTimer = setTimeout(() => {
        companion.removeAttribute('data-reacting');
        companion.dataset.state = companion.matches(':hover') || companion === document.activeElement ? 'idle' : 'walking';
      }, 720);
    };
    let rotationX = -8;
    let rotationY = 12;
    let drag = null;
    const paintCompanion = () => {
      companion.style.setProperty('--rotate-x', `${rotationX}deg`);
      companion.style.setProperty('--rotate-y', `${rotationY}deg`);
    };
    const resetCompanion = () => {
      rotationX = -8;
      rotationY = 12;
      companion.removeAttribute('data-dragging');
      paintCompanion();
    };
    paintCompanion();

    companion.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !companion.hasAttribute('data-reacting')) companion.dataset.state = 'idle';
    });
    companion.addEventListener('focus', () => {
      if (!companion.hasAttribute('data-reacting')) companion.dataset.state = 'idle';
    });
    companion.addEventListener('blur', () => {
      if (!companion.hasAttribute('data-reacting')) companion.dataset.state = 'walking';
    });

    companion.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('.companion-reset')) return;
      drag = { x: event.clientX, y: event.clientY, rotationX, rotationY, moved: false };
      companion.dataset.dragging = 'true';
      companion.setPointerCapture(event.pointerId);
    });
    companion.addEventListener('pointermove', event => {
      if (drag) {
        if (Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) > 8) drag.moved = true;
        rotationY = drag.rotationY + (event.clientX - drag.x) * .65;
        rotationX = Math.max(-34, Math.min(26, drag.rotationX - (event.clientY - drag.y) * .55));
        paintCompanion();
        return;
      }
      if (event.pointerType !== 'mouse' || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
      const bounds = companion.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      companion.style.setProperty('--gaze-x', `${x * 5}px`);
      companion.style.setProperty('--gaze-y', `${y * 4}px`);
      companion.style.setProperty('--hover-x', `${x * 8}deg`);
      companion.style.setProperty('--hover-y', `${-y * 6}deg`);
    }, { passive: true });
    const releaseDrag = event => {
      if (!drag) return;
      const wasClick = !drag.moved;
      drag = null;
      companion.removeAttribute('data-dragging');
      if (companion.hasPointerCapture(event.pointerId)) companion.releasePointerCapture(event.pointerId);
      if (wasClick) triggerReaction();
    };
    companion.addEventListener('pointerup', releaseDrag);
    companion.addEventListener('pointercancel', releaseDrag);
    companion.addEventListener('pointerleave', () => {
      if (drag) return;
      if (!companion.hasAttribute('data-reacting') && companion !== document.activeElement) companion.dataset.state = 'walking';
      companion.style.setProperty('--hover-x', '0deg');
      companion.style.setProperty('--hover-y', '0deg');
      companion.style.setProperty('--gaze-x', '0px');
      companion.style.setProperty('--gaze-y', '0px');
    });
    companion.addEventListener('keydown', event => {
      const step = event.shiftKey ? 12 : 6;
      if (event.key === 'ArrowLeft') rotationY -= step;
      else if (event.key === 'ArrowRight') rotationY += step;
      else if (event.key === 'ArrowUp') rotationX = Math.max(-34, rotationX - step);
      else if (event.key === 'ArrowDown') rotationX = Math.min(26, rotationX + step);
      else if (event.key.toLowerCase() === 'r') resetCompanion();
      else if (event.key === 'Enter' || event.key === ' ') triggerReaction();
      else return;
      event.preventDefault();
      paintCompanion();
    });
    resetButton?.addEventListener('click', resetCompanion);
  }

  if (finePointer && !prefersReducedMotion.matches) {
    document.querySelectorAll('.identity-card, .project-card, .gallery-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        card.style.setProperty('--spot-x', `${(x + .5) * 100}%`);
        card.style.setProperty('--spot-y', `${(y + .5) * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${-y * 2.2}deg) rotateY(${x * 2.2}deg) translateY(-3px)`;
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        card.style.removeProperty('--spot-x');
        card.style.removeProperty('--spot-y');
      });
    });
  }

  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.gallery-card[data-category]')];
  const noResults = document.querySelector('.no-results');
  const filterAnimations = new WeakMap();
  const applyFilter = (filter, updateUrl = false) => {
    let visible = 0;
    cards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      filterAnimations.get(card)?.cancel();
      if (show) {
        card.hidden = false;
        if (updateUrl && !prefersReducedMotion.matches) {
          const animation = card.animate([
            {opacity: 0, transform: 'translateY(16px) scale(.985)'},
            {opacity: 1, transform: 'translateY(0) scale(1)'}
          ], {duration: 420, easing: 'cubic-bezier(.18,.7,.22,1)'});
          filterAnimations.set(card, animation);
        }
      } else card.hidden = true;
      if (show) visible++;
    });
    filters.forEach(button => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (noResults) noResults.hidden = visible !== 0;
    if (updateUrl) {
      const url = new URL(location.href);
      filter === 'all' ? url.searchParams.delete('category') : url.searchParams.set('category', filter);
      history.replaceState({}, '', url);
    }
  };
  if (filters.length) {
    const requested = new URLSearchParams(location.search).get('category');
    applyFilter(filters.some(button => button.dataset.filter === requested) ? requested : 'all');
    filters.forEach(button => button.addEventListener('click', () => applyFilter(button.dataset.filter, true)));
  }

  const dialog = document.querySelector('.details-dialog');
  document.querySelectorAll('[data-details]').forEach(button => button.addEventListener('click', () => {
    if (!dialog) return;
    const [title, summary, kind, description] = button.dataset.details.split('|');
    dialog.querySelector('#detail-title').textContent = title;
    dialog.querySelector('#detail-summary').textContent = summary;
    dialog.querySelector('#detail-kind').textContent = kind;
    dialog.querySelector('#detail-description').textContent = description;
    dialog.showModal();
  }));

  const certificateDialog = document.querySelector('#certificate-preview');
  const certificateViewer = certificateDialog?.querySelector('[data-certificate-viewer]');
  const certificateStatus = certificateDialog?.querySelector('[data-viewer-status]');
  const certificateTitle = certificateDialog?.querySelector('#certificate-preview-title');
  const certificateIssuer = certificateDialog?.querySelector('[data-dialog-issuer]');
  const certificateType = certificateDialog?.querySelector('[data-dialog-type]');
  const certificateDate = certificateDialog?.querySelector('[data-dialog-date]');
  const certificateOriginal = certificateDialog?.querySelector('[data-open-original]');
  let certificateOpener = null;
  if (certificateDialog && certificateViewer && certificateStatus && certificateTitle && certificateOriginal) {
    const showLoadFailure = () => {
      certificateStatus.hidden = false;
      certificateStatus.textContent = 'Preview could not load. Use “Open original” to view the source file.';
    };
    document.querySelectorAll('[data-certificate-preview]').forEach(button => {
      button.addEventListener('click', async () => {
        certificateOpener = button;
        certificateTitle.textContent = button.dataset.title || 'Certificate preview';
        if (certificateIssuer) certificateIssuer.textContent = button.dataset.issuer || '';
        if (certificateType) certificateType.textContent = button.dataset.type || '';
        if (certificateDate) certificateDate.textContent = button.dataset.date || '';
        const originalUrl = button.dataset.original || '';
        certificateOriginal.href = originalUrl || '#';
        certificateOriginal.hidden = !originalUrl;
        certificateViewer.querySelectorAll('iframe, img').forEach(viewer => viewer.remove());
        certificateStatus.hidden = false;
        certificateStatus.textContent = 'Loading original certificate…';
        certificateDialog.showModal();

        if (!originalUrl) {
          showLoadFailure();
          return;
        }

        try {
          const response = await fetch(originalUrl, { method: 'HEAD' });
          if (!response.ok) throw new Error(`Certificate request returned ${response.status}`);
        } catch (error) {
          showLoadFailure();
          return;
        }
        if (!certificateDialog.open) return;

        if (/\.pdf(?:$|[?#])/i.test(originalUrl)) {
          const frame = document.createElement('iframe');
          frame.title = `${button.dataset.title || 'Certificate'} original PDF`;
          frame.src = originalUrl;
          frame.addEventListener('load', () => { certificateStatus.hidden = true; }, { once: true });
          frame.addEventListener('error', showLoadFailure, { once: true });
          certificateViewer.append(frame);
        } else {
          const image = document.createElement('img');
          image.alt = `${button.dataset.title || 'Certificate'} original image`;
          image.addEventListener('load', () => { certificateStatus.hidden = true; }, { once: true });
          image.addEventListener('error', showLoadFailure, { once: true });
          image.src = originalUrl;
          certificateViewer.append(image);
        }
      });
    });
    certificateDialog.querySelector('.certificate-dialog-close')?.addEventListener('click', () => certificateDialog.close());
    certificateDialog.addEventListener('click', event => {
      if (event.target === certificateDialog) certificateDialog.close();
    });
    certificateDialog.addEventListener('close', () => {
      certificateViewer.querySelectorAll('iframe, img').forEach(viewer => viewer.remove());
      certificateStatus.hidden = false;
      certificateStatus.textContent = 'Loading original certificate…';
      certificateOpener?.focus();
    });
  }

  const revealItems = document.querySelectorAll('.section-top, .section h2, .subsection h2, .dark-section h2, .contact-inner h2, .contact-hero h1, .contact-hero .lead, .contact-portrait, .identity-grid, .split-layout, .profile-copy, .profile-portrait, .page-hero:not(.profile-hero) h1, .page-hero:not(.profile-hero) .lead, .project-card, .timeline, .timeline article, .subprojects article, .process article, .gallery-card, .skill-table article, .contact-methods>*, .footer-row');
  if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
    body.classList.add('reveal-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: .01, rootMargin: '0px 0px -8% 0px' });
    const siblingCounters = new WeakMap();
    revealItems.forEach(item => {
      const parent = item.parentElement || document.body;
      const count = siblingCounters.get(parent) || 0;
      siblingCounters.set(parent, count + 1);
      item.classList.add('reveal-item');
      item.style.setProperty('--reveal-delay', `${Math.min(count, 5) * 70}ms`);
      observer.observe(item);
    });
  }

  /* 1-click Copy Email for recruiters */
  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    let copyTimer = 0;
    btn.addEventListener('click', async () => {
      const email = btn.dataset.copyEmail || 'abhi7825agrawal@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.append(tmp);
        tmp.select();
        document.execCommand('copy');
        tmp.remove();
      }
      const prev = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('is-copied');
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove('is-copied');
      }, 1800);
    });
  });

  /* Live screen-roaming companion (Robot Pet + Abhishek Live Photo mode) */
  if (!prefersReducedMotion.matches) {
    const storedAvatar = sessionStorage.getItem('buddyAvatar') || 'bot';
    const storedMode = sessionStorage.getItem('buddyMode') || 'roam';
    const storedHidden = sessionStorage.getItem('buddyHidden') === '1';

    const buddy = document.createElement('div');
    buddy.className = 'live-buddy is-idle';
    buddy.dataset.avatar = storedAvatar;
    buddy.setAttribute('role', 'region');
    buddy.setAttribute('aria-label', 'Interactive live companion. Drag to move, click to play.');
    buddy.innerHTML = `
      <div class="live-buddy-bubble" role="status" aria-live="polite"></div>
      <div class="live-buddy-body">
        <div class="buddy-bot" aria-hidden="true">
          <svg class="buddy-svg" viewBox="0 0 90 102" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="droidBody" x1="18" y1="14" x2="72" y2="82" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#FFFFFF"/>
                <stop offset="60%" stop-color="#EAF1FF"/>
                <stop offset="100%" stop-color="#C8DAFF"/>
              </linearGradient>
              <linearGradient id="droidVisor" x1="22" y1="22" x2="68" y2="46" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#0D1529"/>
                <stop offset="100%" stop-color="#192A52"/>
              </linearGradient>
            </defs>
            <ellipse class="droid-ring" cx="45" cy="94" rx="19" ry="4" fill="#3158FF" fill-opacity="0.28"/>
            <path class="droid-ring" d="M33 82H57L53 90H37L33 82Z" fill="#3158FF" fill-opacity="0.24" stroke="#3158FF" stroke-width="1.5"/>
            <line x1="45" y1="15" x2="45" y2="7" stroke="#4D6294" stroke-width="3" stroke-linecap="round"/>
            <circle class="droid-antenna-tip" cx="45" cy="6" r="4.5" fill="#D8FF3F" stroke="#2D3B5F" stroke-width="2"/>
            <rect x="13" y="29" width="6" height="14" rx="3" fill="#7797E8" stroke="#2D3B5F" stroke-width="2"/>
            <rect x="71" y="29" width="6" height="14" rx="3" fill="#7797E8" stroke="#2D3B5F" stroke-width="2"/>
            <g class="droid-arm-l">
              <rect x="9" y="54" width="12" height="20" rx="6" fill="url(#droidBody)" stroke="#3A4C76" stroke-width="2.2"/>
              <circle cx="15" cy="70" r="2.5" fill="#3158FF"/>
            </g>
            <g class="droid-arm-r">
              <rect x="69" y="54" width="12" height="20" rx="6" fill="url(#droidBody)" stroke="#3A4C76" stroke-width="2.2"/>
              <circle cx="75" cy="70" r="2.5" fill="#3158FF"/>
            </g>
            <rect x="24" y="50" width="42" height="32" rx="14" fill="url(#droidBody)" stroke="#3A4C76" stroke-width="2.4"/>
            <circle class="droid-core" cx="45" cy="65" r="7" fill="#D8FF3F" stroke="#3158FF" stroke-width="2.4"/>
            <circle cx="45" cy="65" r="2.5" fill="#111214"/>
            <rect x="18" y="15" width="54" height="38" rx="17" fill="url(#droidBody)" stroke="#3A4C76" stroke-width="2.4"/>
            <rect x="23" y="21" width="44" height="25" rx="11" fill="url(#droidVisor)" stroke="#3158FF" stroke-width="1.4"/>
            <g class="droid-eye-group">
              <circle cx="35" cy="33.5" r="6" fill="#3158FF" fill-opacity="0.22"/>
              <circle cx="55" cy="33.5" r="6" fill="#3158FF" fill-opacity="0.22"/>
              <g class="droid-pupil">
                <circle cx="35" cy="33.5" r="3.6" fill="#D8FF3F"/>
                <circle cx="55" cy="33.5" r="3.6" fill="#D8FF3F"/>
                <circle cx="36.2" cy="32.2" r="1.2" fill="#FFFFFF"/>
                <circle cx="56.2" cy="32.2" r="1.2" fill="#FFFFFF"/>
              </g>
            </g>
            <g class="droid-eyes-happy" stroke="#D8FF3F" stroke-width="2.6" stroke-linecap="round">
              <path d="M30 35C32 30 38 30 40 35"/>
              <path d="M50 35C52 30 58 30 60 35"/>
            </g>
            <g class="droid-eyes-shock" stroke="#FF6B35" stroke-width="2.4">
              <circle cx="35" cy="33.5" r="4.5" fill="#0D1529"/>
              <circle cx="55" cy="33.5" r="4.5" fill="#0D1529"/>
            </g>
          </svg>
        </div>
        <div class="buddy-photo" aria-hidden="true">
          <img src="/assets/abhishek-portrait.jpg" alt="Abhishek Agrawal live avatar">
          <span class="buddy-photo-dot"></span>
        </div>
      </div>
    `;

    const dock = document.createElement('div');
    dock.className = 'buddy-dock';
    dock.setAttribute('aria-label', 'Live companion controls');
    dock.innerHTML = `
      <button type="button" data-buddy-mode="roam" aria-pressed="${storedMode === 'roam'}">Roam</button>
      <button type="button" data-buddy-mode="follow" aria-pressed="${storedMode === 'follow'}">Follow</button>
      <button type="button" data-buddy-avatar aria-pressed="${storedAvatar === 'photo'}">${storedAvatar === 'photo' ? 'Bot' : 'Live Pic'}</button>
      <button type="button" class="dock-hide" data-buddy-hide aria-label="Hide live companion" title="Hide companion">×</button>
    `;

    const reopenBtn = document.createElement('button');
    reopenBtn.type = 'button';
    reopenBtn.className = 'buddy-reopen';
    reopenBtn.innerHTML = '<i></i><span>LIVE BUDDY</span>';

    body.append(buddy, dock, reopenBtn);

    const bubble = buddy.querySelector('.live-buddy-bubble');
    const eyes = [...buddy.querySelectorAll('.droid-pupil')];
    const avatarBtn = dock.querySelector('[data-buddy-avatar]');
    const modeBtns = [...dock.querySelectorAll('[data-buddy-mode]')];

    const pad = 16;
    const buddyW = () => buddy.offsetWidth || 88;
    const buddyH = () => buddy.offsetHeight || 108;
    const clampPos = (x, y) => ({
      x: Math.max(pad, Math.min(innerWidth - buddyW() - pad, x)),
      y: Math.max(76, Math.min(innerHeight - buddyH() - 64, y))
    });

    let pos = clampPos(innerWidth < 700 ? 16 : 34, innerWidth < 700 ? innerHeight - 148 : innerHeight - 175);
    let target = { ...pos };
    let vel = { x: 0, y: 0 };
    let pointer = { x: innerWidth / 2, y: innerHeight / 2, active: false };
    let mode = storedMode;
    let isHidden = storedHidden;
    let dragState = null;
    let bubbleTimer = 0;
    let roamTimer = 0;
    let reactTimer = 0;

    const linesBot = [
      'Scanning Advance-IDS... clean.',
      'ASP.NET Core 10 & C# ready!',
      'Drag me anywhere on screen!',
      'Try "Live Pic" mode →',
      'UPI anomaly check: 0% fraud',
      'Double-click for a 360° flip!'
    ];
    const linesPhoto = [
      'Live Abhishek mode!',
      'Full-Stack × Cyber Security',
      'Let’s build something secure.',
      'Click for a quick spin!',
      'Based in Jaipur · Open to work'
    ];

    const say = (text, duration = 2600) => {
      if (isHidden) return;
      bubble.textContent = text;
      bubble.classList.add('is-open');
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => bubble.classList.remove('is-open'), duration);
    };

    const pickRoamTarget = () => {
      const mobile = innerWidth < 700;
      const w = innerWidth - buddyW() - pad * 2;
      const h = innerHeight - buddyH() - 140;
      const edgeBias = mobile ? true : Math.random() < 0.65;
      const rx = edgeBias
        ? (Math.random() < 0.5 ? pad + Math.random() * (mobile ? 18 : 90) : innerWidth - buddyW() - pad - Math.random() * (mobile ? 18 : 90))
        : pad + Math.random() * Math.max(40, w);
      const ry = mobile
        ? (Math.random() < 0.5 ? innerHeight - buddyH() - 78 - Math.random() * 60 : 84 + Math.random() * 60)
        : 84 + Math.random() * Math.max(40, h);
      target = clampPos(rx, ry);
      if (Math.random() < 0.35 && !dragState) {
        const pool = buddy.dataset.avatar === 'photo' ? linesPhoto : linesBot;
        say(pool[Math.floor(Math.random() * pool.length)], 2400);
      }
    };

    const scheduleRoam = () => {
      clearTimeout(roamTimer);
      roamTimer = setTimeout(() => {
        if (mode === 'roam' && !dragState && !isHidden) pickRoamTarget();
        scheduleRoam();
      }, 3200 + Math.random() * 2600);
    };

    const syncVisibility = () => {
      buddy.classList.toggle('is-hidden', isHidden);
      dock.style.display = isHidden ? 'none' : 'flex';
      reopenBtn.classList.toggle('is-visible', isHidden);
      sessionStorage.setItem('buddyHidden', isHidden ? '1' : '0');
    };
    syncVisibility();

    const triggerPlay = (spin = false) => {
      buddy.classList.remove('is-happy', 'is-spin');
      void buddy.offsetWidth;
      buddy.classList.add(spin ? 'is-spin' : 'is-happy');
      const pool = buddy.dataset.avatar === 'photo' ? linesPhoto : linesBot;
      say(spin ? 'Wheee! 360°' : pool[Math.floor(Math.random() * pool.length)], 2000);
      clearTimeout(reactTimer);
      reactTimer = setTimeout(() => buddy.classList.remove('is-happy', 'is-spin'), 700);
    };

    document.addEventListener('pointermove', event => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      if (dragState) {
        const next = clampPos(event.clientX - dragState.ox, event.clientY - dragState.oy);
        vel.x = next.x - pos.x;
        vel.y = next.y - pos.y;
        pos = next;
        target = { ...pos };
        if (Math.hypot(event.clientX - dragState.sx, event.clientY - dragState.sy) > 6) dragState.moved = true;
      }
    }, { passive: true });

    buddy.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      dragState = {
        sx: event.clientX, sy: event.clientY,
        ox: event.clientX - pos.x, oy: event.clientY - pos.y,
        moved: false
      };
      buddy.classList.add('is-dragging');
      buddy.setPointerCapture(event.pointerId);
    });

    const endDrag = event => {
      if (!dragState) return;
      const wasClick = !dragState.moved;
      dragState = null;
      buddy.classList.remove('is-dragging');
      if (buddy.hasPointerCapture(event.pointerId)) buddy.releasePointerCapture(event.pointerId);
      if (wasClick) {
        triggerPlay(false);
      } else {
        target = clampPos(pos.x + vel.x * 6, pos.y + vel.y * 6);
      }
    };
    buddy.addEventListener('pointerup', endDrag);
    buddy.addEventListener('pointercancel', endDrag);
    buddy.addEventListener('dblclick', () => triggerPlay(true));

    modeBtns.forEach(btn => btn.addEventListener('click', () => {
      mode = btn.dataset.buddyMode;
      sessionStorage.setItem('buddyMode', mode);
      modeBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      if (mode === 'roam') {
        pickRoamTarget();
        say('Roaming mode ON!');
      } else {
        say('Following your cursor!');
      }
    }));

    avatarBtn.addEventListener('click', () => {
      const next = buddy.dataset.avatar === 'photo' ? 'bot' : 'photo';
      buddy.dataset.avatar = next;
      sessionStorage.setItem('buddyAvatar', next);
      avatarBtn.setAttribute('aria-pressed', String(next === 'photo'));
      avatarBtn.textContent = next === 'photo' ? 'Bot' : 'Live Pic';
      triggerPlay(true);
    });

    dock.querySelector('[data-buddy-hide]').addEventListener('click', () => {
      isHidden = true;
      syncVisibility();
    });
    reopenBtn.addEventListener('click', () => {
      isHidden = false;
      syncVisibility();
      triggerPlay(false);
    });

    addEventListener('resize', () => {
      pos = clampPos(pos.x, pos.y);
      target = clampPos(target.x, target.y);
    }, { passive: true });

    const tickBuddy = () => {
      if (!isHidden && !dragState) {
        if (mode === 'follow' && pointer.active) {
          const offsetX = pointer.x > innerWidth * 0.65 ? -86 : 48;
          const offsetY = pointer.y > innerHeight * 0.72 ? -96 : 24;
          target = clampPos(pointer.x + offsetX, pointer.y + offsetY);
        }
        const dx = target.x - pos.x;
        const dy = target.y - pos.y;
        const dist = Math.hypot(dx, dy);
        const speed = mode === 'follow' ? 0.085 : 0.032;

        if (dist > 1.5) {
          pos.x += dx * speed;
          pos.y += dy * speed;
          buddy.classList.add('is-walking');
          buddy.classList.remove('is-idle');
          const flip = dx < -2 ? -1 : dx > 2 ? 1 : Number(buddy.style.getPropertyValue('--buddy-flip') || 1);
          buddy.style.setProperty('--buddy-flip', String(flip));
          buddy.style.setProperty('--buddy-tilt', `${Math.max(-9, Math.min(9, dx * 0.08)).toFixed(1)}deg`);
        } else {
          buddy.classList.remove('is-walking');
          buddy.classList.add('is-idle');
          buddy.style.setProperty('--buddy-tilt', '0deg');
        }

        // Eye gaze tracks cursor
        const cx = pos.x + buddyW() / 2;
        const cy = pos.y + buddyH() / 2;
        const gx = Math.max(-2.5, Math.min(2.5, (pointer.x - cx) / 90));
        const gy = Math.max(-2.5, Math.min(2.5, (pointer.y - cy) / 90));
        eyes.forEach(eye => {
          eye.style.setProperty('--buddy-gaze-x', `${gx.toFixed(2)}px`);
          eye.style.setProperty('--buddy-gaze-y', `${gy.toFixed(2)}px`);
        });
      }

      buddy.style.setProperty('--buddy-x', `${pos.x.toFixed(1)}px`);
      buddy.style.setProperty('--buddy-y', `${pos.y.toFixed(1)}px`);
      requestAnimationFrame(tickBuddy);
    };

    if (!isHidden) {
      setTimeout(() => say('Hey! Drag or click me!', 2500), 1100);
    }
    scheduleRoam();
    requestAnimationFrame(tickBuddy);
  }
})();
