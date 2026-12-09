(() => {
  const body = document.body;
  const header = document.querySelector('.header');
  const progressBar = document.querySelector('.progress');
  const nav = document.querySelector('#nav');
  const menuToggle = document.querySelector('.menu-toggle');
  const portrait = document.querySelector('.portrait-story');
  const profilePortraits = [...document.querySelectorAll('[data-photo-reveal]')];
  const projectScenes = [...document.querySelectorAll('.project-art')];
  const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  if (nav && menuToggle) {
    body.classList.add('nav-ready');
    const closeMenu = () => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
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
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  const skillExplorer = document.querySelector('[data-skill-explorer]');
  if (skillExplorer) {
    const tabs = [...skillExplorer.querySelectorAll('[role="tab"]')];
    const nodes = skillExplorer.querySelector('#skill-nodes');
    const title = skillExplorer.querySelector('#skill-title');
    const copy = skillExplorer.querySelector('#skill-copy');
    const panel = skillExplorer.querySelector('#skill-panel');
    const index = skillExplorer.querySelector('#skill-index');
    const count = skillExplorer.querySelector('#skill-count');
    const selected = skillExplorer.querySelector('#skill-selected');
    const selectedCopy = skillExplorer.querySelector('#skill-selected-copy');
    const skillNotes = {
      'C#': 'Used in the Shelfwise project stack.',
      'ASP.NET Core MVC': 'Framework used to build the Shelfwise project.',
      '.NET 10': 'Runtime and platform listed for Shelfwise.',
      'Entity Framework Core': 'Data access technology listed in the Shelfwise stack.',
      'SQL Server': 'Database technology listed for Shelfwise.',
      'HTML': 'Used to structure this portfolio and web interfaces.',
      'CSS': 'Used for responsive layouts, visual styles, and the 3D companion.',
      'JavaScript': 'Used for portfolio interactions and web project interfaces.',
      'Python': 'Used in the Advance-IDS and fraud analysis projects.',
      'FastAPI': 'Used for the UPI Fraud Pattern Analyzer service.',
      'Scapy': 'Used by the Advance-IDS packet collection workflow.',
      'NetworkX': 'Used for graph analysis in the UPI fraud project.',
      'Scikit-learn': 'Used for the Isolation Forest analysis in the UPI project.',
      'Intrusion detection': 'Explored through the Advance-IDS project.',
      'Fraud analysis': 'Explored through a transaction analysis project.',
      'Figma': 'Part of my interface and visual design practice.',
      'Canva': 'Part of my graphic design practice.',
      'Wireframing': 'Used to explore interface structure and hierarchy.',
      'Interface hierarchy': 'A focus in my UI design learning and practice.',
      'Visual exploration': 'An ongoing personal design practice.'
    };
    const selectNode = node => {
      nodes.querySelectorAll('.skill-node').forEach(item => {
        const active = item === node;
        item.classList.toggle('is-selected', active);
        item.setAttribute('aria-pressed', String(active));
      });
      selected.textContent = node.textContent;
      selectedCopy.textContent = skillNotes[node.textContent] || 'Part of my current project and learning toolkit.';
    };
    const activateTab = (tab, focus = false) => {
      tabs.forEach(item => {
        const active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
      });
      panel.setAttribute('aria-labelledby', tab.id);
      title.textContent = tab.dataset.title;
      copy.textContent = tab.dataset.copy;
      index.textContent = `${tab.dataset.index} / ${tab.dataset.title.toUpperCase()}`;
      const skills = tab.dataset.skills.split('|');
      count.textContent = `${String(skills.length).padStart(2, '0')} TOOLS`;
      nodes.setAttribute('aria-label', `${tab.textContent} skills`);
      nodes.replaceChildren(...skills.map((skill, position) => {
        const button = document.createElement('button');
        button.className = `skill-node${position === 0 ? ' is-selected' : ''}`;
        button.type = 'button';
        button.setAttribute('aria-pressed', String(position === 0));
        button.textContent = skill;
        return button;
      }));
      selectNode(nodes.querySelector('.skill-node'));
      if (focus) tab.focus();
    };
    tabs.forEach((tab, position) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', event => {
        let next = position;
        if (event.key === 'ArrowRight') next = (position + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (position - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        activateTab(tabs[next], true);
      });
    });
    nodes.addEventListener('click', event => {
      const button = event.target.closest('.skill-node');
      if (button) selectNode(button);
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
      companion.style.removeAttribute('data-dragging');
      paintCompanion();
    };
    paintCompanion();

    companion.addEventListener('pointerdown', event => {
      if (event.button !== 0 || event.target.closest('.companion-reset')) return;
      drag = { x: event.clientX, y: event.clientY, rotationX, rotationY };
      companion.dataset.dragging = 'true';
      companion.setPointerCapture(event.pointerId);
    });
    companion.addEventListener('pointermove', event => {
      if (drag) {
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
      drag = null;
      companion.removeAttribute('data-dragging');
      if (companion.hasPointerCapture(event.pointerId)) companion.releasePointerCapture(event.pointerId);
    };
    companion.addEventListener('pointerup', releaseDrag);
    companion.addEventListener('pointercancel', releaseDrag);
    companion.addEventListener('pointerleave', () => {
      if (drag) return;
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
      else return;
      event.preventDefault();
      paintCompanion();
    });
    resetButton?.addEventListener('click', resetCompanion);
  }

  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !prefersReducedMotion.matches) {
    document.querySelectorAll('.identity-card, .project-card, .gallery-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        card.style.transform = `perspective(900px) rotateX(${-y * 2.2}deg) rotateY(${x * 2.2}deg) translateY(-3px)`;
      }, { passive: true });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
  }

  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('.gallery-card[data-category]')];
  const noResults = document.querySelector('.no-results');
  const applyFilter = (filter, updateUrl = false) => {
    let visible = 0;
    cards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.hidden = !show;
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

  const revealItems = document.querySelectorAll('.section-top, .identity-grid, .split-layout, .profile-copy, .profile-portrait, .page-hero:not(.profile-hero) h1, .page-hero:not(.profile-hero) .lead, .project-card, .timeline, .timeline article, .subprojects article, .process article, .gallery-card, .skill-table article, .contact-methods>*');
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
