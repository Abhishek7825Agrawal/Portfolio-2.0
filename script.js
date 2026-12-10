(() => {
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
    let cursorX = -40;
    let cursorY = -40;
    let cursorFrame = 0;

    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      cursorX = event.clientX;
      cursorY = event.clientY;
      if (!cursorFrame) cursorFrame = requestAnimationFrame(() => {
        cursor.style.setProperty('--cursor-x', `${cursorX}px`);
        cursor.style.setProperty('--cursor-y', `${cursorY}px`);
        cursor.classList.add('is-visible');
        cursorFrame = 0;
      });
    }, {passive: true});
    document.addEventListener('pointerover', event => {
      if (event.target.closest('a,button,[role="button"]')) cursor.classList.add('is-active');
    }, {passive: true});
    document.addEventListener('pointerout', event => {
      const from = event.target.closest('a,button,[role="button"]');
      const to = event.relatedTarget instanceof Element ? event.relatedTarget.closest('a,button,[role="button"]') : null;
      if (from && !to) cursor.classList.remove('is-active');
    }, {passive: true});
    addEventListener('blur', () => cursor.classList.remove('is-visible'));

    document.querySelectorAll('.button').forEach(button => {
      let frame = 0;
      let x = 0;
      let y = 0;
      button.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const bounds = button.getBoundingClientRect();
        x = Math.max(-6, Math.min(6, (event.clientX - bounds.left - bounds.width / 2) * .1));
        y = Math.max(-5, Math.min(5, (event.clientY - bounds.top - bounds.height / 2) * .12));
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
    let sceneX = 0;
    let sceneY = 0;
    let sceneFrame = 0;
    const paintScene = () => {
      depthLayers.forEach(([layer, depth]) => {
        layer.style.setProperty('--depth-x', `${sceneX * depth * 22}px`);
        layer.style.setProperty('--depth-y', `${sceneY * depth * 18}px`);
      });
      sceneFrame = 0;
    };
    heroScene.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const bounds = heroScene.getBoundingClientRect();
      sceneX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
      sceneY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
      if (!sceneFrame) sceneFrame = requestAnimationFrame(paintScene);
    }, {passive: true});
    heroScene.addEventListener('pointerleave', () => {
      sceneX = 0;
      sceneY = 0;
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
      const inset = 13 * (1 - amount);
      const radius = 170 * (1 - amount);
      if (frame) {
        frame.style.clipPath = `inset(${inset}% ${inset}% round ${radius}px)`;
        frame.style.transform = `translateY(${(1 - amount) * 22}px) scale(${.84 + amount * .16})`;
      }
      if (copy) {
        copy.style.opacity = String(1 - amount * .78);
        copy.style.transform = `translateY(${-amount * 34}px)`;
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
    revealItems.forEach((item, index) => {
      item.classList.add('reveal-item');
      item.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 65}ms`);
      observer.observe(item);
    });
  }
})();
