// ======================================================
// Adhyayan Publishers & Distributors · site script
// ======================================================

(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- Navbar: shrink on scroll + expose its height for sticky sub-bars
    const nav = document.getElementById("siteNav");

    const syncNav = () => {
        if (!nav) return;
        nav.classList.toggle("is-scrolled", window.scrollY > 40);
        root.style.setProperty("--nav-h", nav.offsetHeight + "px");
    };

    syncNav();
    window.addEventListener("scroll", syncNav, { passive: true });
    window.addEventListener("resize", syncNav);
    if (nav) nav.addEventListener("transitionend", syncNav);

    // ---- Scroll reveal
    const revealEls = document.querySelectorAll(".reveal");

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealEls.forEach(el => el.classList.add("is-visible"));
    } else {
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        revealEls.forEach(el => io.observe(el));
    }

    // ---- Count-up stats
    const counters = document.querySelectorAll("[data-count]");

    if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
        const fmt = new Intl.NumberFormat("en-IN");

        const run = (el) => {
            const target = parseInt(el.dataset.count, 10);
            const start = performance.now();
            const duration = 1600;

            const tick = (now) => {
                const p = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = fmt.format(Math.round(target * eased));
                if (p < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        };

        const co = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    run(entry.target);
                    co.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        counters.forEach(el => {
            el.textContent = "0";
            co.observe(el);
        });
    }

    // ---- Show / hide password
    document.querySelectorAll(".pw-toggle").forEach(btn => {
        btn.addEventListener("click", () => {
            const input = btn.parentElement.querySelector("input");
            const show = input.type === "password";
            input.type = show ? "text" : "password";
            btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
            btn.querySelector("i").className = show ? "bi bi-eye-slash" : "bi bi-eye";
        });
    });
})();
