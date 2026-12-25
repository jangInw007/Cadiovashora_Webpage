/* แอนิเมชันหน้าหลัก: ส่วนหัวไล่ขึ้นตอนเปิดหน้า การ์ดลอยขึ้นตอนเลื่อน ตัวเลขนับขึ้น */
(function () {
    if (!window.IntersectionObserver || !Element.prototype.animate ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const EASE = 'cubic-bezier(.2,.8,.2,1)';
    const rise = (node, delay, from) => node.animate(
        [{ opacity: 0, transform: from || 'translateY(70px) scale(.94)' }, { opacity: 1, transform: 'none' }],
        { duration: 850, delay: delay, easing: EASE, fill: 'backwards' });

    // ส่วนหัว: ไล่ขึ้นทีละชิ้นตอนเปิดหน้า
    document.querySelectorAll('.header-content > .tag, .header-content .title-line, .header-content > .divider, .header-content > .en-title, .cta-group .btn')
        .forEach((node, i) => rise(node, i * 120));

    // ตัวเลขสถิตินับขึ้นจาก 0 (รองรับทศนิยม)
    function countUp(node, delay) {
        const text = node.firstChild;
        if (!text || text.nodeType !== 3) return;
        const original = text.nodeValue;
        const m = original.match(/\d+(\.\d+)?/);
        if (!m) return;
        const end = Number(m[0]), digits = m[1] ? m[1].length - 1 : 0;
        const draw = v => { text.nodeValue = original.replace(m[0], v.toFixed(digits)); };
        draw(0);
        let start;
        const step = now => {
            if (start === undefined) start = now + delay;
            const x = Math.min(Math.max((now - start) / 1500, 0), 1);
            draw(end * (1 - Math.pow(1 - x, 3)));
            if (x < 1) requestAnimationFrame(step); else text.nodeValue = original;
        };
        requestAnimationFrame(step);
    }

    // ซ่อนไว้ก่อน พอเลื่อนมาถึงค่อยแสดง (ครั้งเดียว)
    const styles = new Map();
    const watcher = new IntersectionObserver(entries => {
        let order = 0;
        entries.filter(e => e.isIntersecting).forEach(e => {
            const node = e.target, delay = Math.min(order++ * 130, 650);
            watcher.unobserve(node);
            node.classList.remove('pre');
            rise(node, delay, styles.get(node));
            const num = node.querySelector('.stat-num');
            if (num) countUp(num, delay);
        });
    }, { rootMargin: '0px 0px -22% 0px' });   // ต้องเลื่อนขึ้นมาเกิน 22% จากขอบล่างก่อนจึงเริ่ม

    // สุดหน้าแล้ว: แสดงชิ้นที่อยู่ล่างมากจนเลื่อนไปไม่ถึงเส้นเริ่ม
    window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
        document.querySelectorAll('.pre').forEach((node, i) => {
            watcher.unobserve(node);
            node.classList.remove('pre');
            rise(node, Math.min(i * 130, 650), styles.get(node));
        });
    }, { passive: true });

    function reveal(selector, from) {
        document.querySelectorAll(selector).forEach(node => {
            node.classList.add('pre');
            styles.set(node, from);
            watcher.observe(node);
        });
    }
    reveal('.section-header, .abstract-box, .tmao-flow, .chatbot-row, .workflow-container, .video-box');
    reveal('.stat, .var-card, .pipe-step, .test-card, .link-card, .member-card');
    reveal('.tech-box', 'translateY(40px) scale(.6)');
    reveal('.award-feature:not(.reverse)', 'translateX(-120px)');
    reveal('.award-feature.reverse', 'translateX(120px)');
})();
