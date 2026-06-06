import Lenis from './node_modules/lenis/dist/lenis.mjs';

(function () {
    'use strict';

    document.documentElement.classList.add('has-js');

    const navToggle = document.querySelector('.nav-toggle');
    const nav = document.querySelector('.nav');
    const navLinks = document.querySelectorAll('.nav-list a');
    const hashNavLinks = document.querySelectorAll('.nav-list a[href^="#"]');
    const header = document.querySelector('.site-header');
    const progressBar = document.querySelector('.scroll-progress');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const lenis = prefersReducedMotion.matches
        ? null
        : new Lenis({
            autoRaf: false,
            lerp: 0.09,
            duration: 1,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smoothWheel: true,
            syncTouch: true,
            anchors: {
                offset: -88,
                duration: 0.9,
            },
        });

    function closeNav() {
        if (!navToggle || !nav) return;
        navToggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
        document.body.classList.remove('nav-open');
        if (lenis) lenis.start();
    }

    function openNav() {
        if (!navToggle || !nav) return;
        navToggle.setAttribute('aria-expanded', 'true');
        nav.classList.add('is-open');
        document.body.classList.add('nav-open');
        if (lenis) lenis.stop();
    }

    if (navToggle && nav) {
        navToggle.addEventListener('click', function () {
            const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
            if (isOpen) closeNav();
            else openNav();
        });
    }

    navLinks.forEach(function (link) {
        link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeNav();
    });

    function scrollToTarget(target) {
        if (!target) return;

        if (lenis) {
            lenis.start();
            lenis.scrollTo(target, {
                offset: -88,
                duration: 0.9,
                force: true,
            });
            return;
        }

        if (typeof target === 'number') {
            window.scrollTo({
                top: target,
                behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
            });
            return;
        }

        target.scrollIntoView({
            behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
            block: 'start',
        });
    }

    document.addEventListener('click', function (event) {
        const link = event.target.closest('a[href^="#"]');
        if (!link || !document.body.contains(link)) return;

        const href = link.getAttribute('href');
        if (!href) return;

        event.preventDefault();

        if (href === '#') {
            scrollToTarget(0);
            return;
        }

        const target = document.querySelector(href);
        if (target) scrollToTarget(target);
    });

    const sections = document.querySelectorAll('main section[id]');

    function updateActiveNav(currentScroll) {
        let current = '';
        const position = currentScroll + 120;

        sections.forEach(function (section) {
            const top = section.offsetTop;
            const bottom = top + section.offsetHeight;
            if (position >= top && position < bottom) {
                current = section.id;
            }
        });

        hashNavLinks.forEach(function (link) {
            if (link.getAttribute('href') === '#' + current) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    }

    function updateCurrentPageNav() {
        const pageName = window.location.pathname.split('/').pop() || 'index.html';

        navLinks.forEach(function (link) {
            const href = link.getAttribute('href');
            if (!href || href.charAt(0) === '#') return;

            const linkPage = href.split('#')[0];
            if (linkPage === pageName) {
                link.setAttribute('aria-current', 'true');
            }
        });
    }

    function updateScrollUi() {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const currentScroll = lenis ? lenis.scroll : window.scrollY;
        const progress = Math.min(1, Math.max(0, currentScroll / maxScroll));

        if (header) header.classList.toggle('is-scrolled', currentScroll > 12);
        if (progressBar) progressBar.style.transform = 'scaleX(' + progress + ')';
        document.documentElement.style.setProperty('--scroll-y', currentScroll + 'px');
        document.documentElement.style.setProperty('--scroll-progress', progress);
        updateActiveNav(currentScroll);
    }

    let ticking = false;

    function requestScrollUi() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            updateScrollUi();
            ticking = false;
        });
    }

    if (lenis) {
        lenis.on('scroll', updateScrollUi);
        function raf(time) {
            lenis.raf(time);
            window.requestAnimationFrame(raf);
        }
        window.requestAnimationFrame(raf);
    } else {
        window.addEventListener('scroll', requestScrollUi, { passive: true });
    }

    window.addEventListener('resize', requestScrollUi);
    updateCurrentPageNav();
    updateScrollUi();

    const heroSlides = document.querySelectorAll('.hero-slide');
    const heroSlideDots = document.querySelectorAll('.hero-slide-dot');
    const hero = document.querySelector('.hero');
    const heroPrevButton = document.querySelector('.hero-arrow-prev');
    const heroNextButton = document.querySelector('.hero-arrow-next');

    if (heroSlides.length > 1) {
        let activeHeroSlide = 0;
        let heroSlideTimer = null;
        let isHeroPaused = false;

        function showHeroSlide(index) {
            activeHeroSlide = (index + heroSlides.length) % heroSlides.length;

            heroSlides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('is-active', slideIndex === activeHeroSlide);
            });

            heroSlideDots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('is-active', dotIndex === activeHeroSlide);
            });
        }

        function startHeroSlideshow() {
            if (prefersReducedMotion.matches) return;
            if (isHeroPaused) return;
            if (heroSlideTimer) window.clearInterval(heroSlideTimer);
            heroSlideTimer = window.setInterval(function () {
                showHeroSlide(activeHeroSlide + 1);
            }, 5200);
        }

        function stopHeroSlideshow() {
            if (!heroSlideTimer) return;
            window.clearInterval(heroSlideTimer);
            heroSlideTimer = null;
        }

        heroSlideDots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                showHeroSlide(index);
                startHeroSlideshow();
            });
        });

        if (heroPrevButton) {
            heroPrevButton.addEventListener('click', function () {
                showHeroSlide(activeHeroSlide - 1);
                startHeroSlideshow();
            });
        }

        if (heroNextButton) {
            heroNextButton.addEventListener('click', function () {
                showHeroSlide(activeHeroSlide + 1);
                startHeroSlideshow();
            });
        }

        if (hero) {
            hero.addEventListener('mouseenter', function () {
                isHeroPaused = true;
                stopHeroSlideshow();
            });

            hero.addEventListener('mouseleave', function () {
                isHeroPaused = false;
                startHeroSlideshow();
            });

            hero.addEventListener('focusin', function () {
                isHeroPaused = true;
                stopHeroSlideshow();
            });

            hero.addEventListener('focusout', function () {
                isHeroPaused = false;
                startHeroSlideshow();
            });
        }

        showHeroSlide(0);
        startHeroSlideshow();
    }

    const statCounters = document.querySelectorAll('[data-count-up]');

    function animateStatCounter(counter) {
        const target = Number(counter.dataset.target || 0);
        const suffix = counter.dataset.suffix || '';
        const duration = 1300;
        const startTime = performance.now();

        function tick(now) {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.round(target * eased) + suffix;

            if (progress < 1) {
                window.requestAnimationFrame(tick);
            } else {
                counter.textContent = target + suffix;
            }
        }

        window.requestAnimationFrame(tick);
    }

    if (statCounters.length) {
        if (!('IntersectionObserver' in window) || prefersReducedMotion.matches) {
            statCounters.forEach(function (counter) {
                counter.textContent = (counter.dataset.target || '0') + (counter.dataset.suffix || '');
            });
        } else {
            const statObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    animateStatCounter(entry.target);
                    statObserver.unobserve(entry.target);
                });
            }, {
                threshold: 0.55,
            });

            statCounters.forEach(function (counter) {
                statObserver.observe(counter);
            });
        }
    }

    const reveals = document.querySelectorAll('.reveal');

    if (reveals.length && 'IntersectionObserver' in window && !prefersReducedMotion.matches) {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '0px 0px -10% 0px',
            threshold: 0.12,
        });

        reveals.forEach(function (element, index) {
            element.style.setProperty('--reveal-delay', Math.min((index % 8) * 65, 420) + 'ms');
            observer.observe(element);
        });
    } else {
        reveals.forEach(function (element) {
            element.classList.add('is-visible');
        });
    }

    const form = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    if (form && formStatus) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();

            const name = document.getElementById('name');
            const email = document.getElementById('email');
            const project = document.getElementById('project');

            if (!name || !email || !project) return;

            const senderName = name.value.trim();
            const senderEmail = email.value.trim();
            const projectDetails = project.value.trim();

            if (!senderName || !senderEmail || !projectDetails) {
                formStatus.textContent = 'Please fill in every field.';
                formStatus.className = 'form-status error';
                return;
            }

            if (!email.checkValidity()) {
                formStatus.textContent = 'Please enter a valid email address.';
                formStatus.className = 'form-status error';
                return;
            }

            const subject = 'Project inquiry from ' + senderName;
            const body =
                'Name: ' + senderName +
                '\nEmail: ' + senderEmail +
                '\n\nProject details:\n' + projectDetails +
                '\n\nSent from The ETO Hub website.';

            const mailto =
                'mailto:support@etohubs.com?subject=' +
                encodeURIComponent(subject) +
                '&body=' +
                encodeURIComponent(body);

            formStatus.textContent = 'Opening your email app...';
            formStatus.className = 'form-status success';
            window.location.href = mailto;

            window.setTimeout(function () {
                formStatus.textContent =
                    'If nothing opened, email support@etohubs.com directly with the same details.';
            }, 1200);
        });
    }
})();
