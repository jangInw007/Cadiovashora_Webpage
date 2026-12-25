// Change navbar style on scroll
window.addEventListener('scroll', function() {
    const nav = document.querySelector('nav');
    if (window.scrollY > 50) {
        nav.style.backgroundColor = 'rgba(255, 255, 255, 1)';
        nav.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
    } else {
        nav.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
        nav.style.boxShadow = 'none';
    }
});

// ทำงานทุกครั้งที่เลื่อนหน้า:
// 1) แถบความคืบหน้าใต้ navbar: เลื่อนไปกี่ % ของทั้งหน้า แถบก็ยาวเท่านั้น
// 2) ไฮไลต์เมนูด้านบนตามหัวข้อที่กำลังอ่านอยู่
(function() {
    const bar = document.querySelector('.scroll-progress');
    const nav = document.querySelector('nav');
    const links = Array.from(document.querySelectorAll('nav ul a[href^="#"]'));
    const sections = links.map(function(a) { return document.querySelector(a.getAttribute('href')); });
    let ticking = false;

    function updateProgress(max) {
        if (!bar) return;
        const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
        bar.style.transform = 'scaleX(' + ratio + ')';
    }

    function updateActive(max) {
        // หัวข้อที่กำลังอ่าน = หัวข้อสุดท้ายที่ขอบบนเลื่อนผ่านใต้ navbar มาแล้ว
        const line = nav.offsetHeight + 40;
        let current = 0;
        sections.forEach(function(sec, i) {
            if (sec && sec.getBoundingClientRect().top <= line) current = i;
        });
        // เลื่อนจนสุดหน้าแล้ว ให้ไฮไลต์หัวข้อสุดท้าย (หัวข้อสุดท้ายสั้น ขอบบนอาจเลื่อนไม่ถึงเส้น)
        if (max > 0 && window.scrollY >= max - 2) current = sections.length - 1;
        links.forEach(function(a, i) { a.classList.toggle('active', i === current); });
    }

    function update() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        updateProgress(max);
        updateActive(max);
        ticking = false;
    }
    function onScroll() {
        if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', update);  // ความสูงหน้าเปลี่ยนหลังรูปโหลดเสร็จ
    update();
})();

// Image sliders (awards): วนต่อไปเรื่อย ๆ ไม่กรอกลับหน้าแรก
// วิธีทำ: ก๊อปรูปสุดท้ายไปไว้หน้าสุด และก๊อปรูปแรกไปไว้ท้ายสุด
//   [ก๊อปรูปสุดท้าย] รูป1 รูป2 ... รูปสุดท้าย [ก๊อปรูป1]
// พอเลื่อนไปถึงรูปก๊อป ก็กระโดดไปรูปจริงที่หน้าตาเหมือนกันทันที (ไม่มี animation) ผู้ใช้จึงไม่เห็นรอยต่อ
document.querySelectorAll('.slider').forEach(function(slider) {
    const track = slider.querySelector('.slides');
    const real = Array.from(track.children);
    const n = real.length;
    const dotsBox = slider.querySelector('.dots');
    const loop = n > 1;

    if (loop) {
        const head = real[n - 1].cloneNode(true);
        const tail = real[0].cloneNode(true);
        [head, tail].forEach(function(c) {
            c.classList.add('clone');
            c.setAttribute('aria-hidden', 'true');
        });
        track.insertBefore(head, real[0]);
        track.appendChild(tail);
    }
    const offset = loop ? 1 : 0;  // ตำแหน่งของรูปจริงรูปแรกใน track

    const dots = real.map(function(_, i) {
        const b = document.createElement('button');
        b.setAttribute('aria-label', 'ไปยังรูปที่ ' + (i + 1));
        b.addEventListener('click', function() { go(i + offset); });
        dotsBox.appendChild(b);
        return b;
    });

    let last = offset;
    function pos() { return Math.round(track.scrollLeft / track.clientWidth); }
    function go(p) { track.scrollTo({ left: p * track.clientWidth, behavior: 'smooth' }); }
    function jump(p) {
        track.style.scrollBehavior = 'auto';
        track.scrollLeft = p * track.clientWidth;
        track.style.scrollBehavior = '';
    }
    function update() {
        last = pos();
        const r = ((last - offset) % n + n) % n;
        dots.forEach(function(d, i) { d.classList.toggle('active', i === r); });
    }
    // เลื่อนเสร็จแล้ว ถ้าหยุดอยู่ที่รูปก๊อป ให้กระโดดไปรูปจริง
    function settle() {
        const p = pos();
        if (loop && p === 0) jump(n);
        else if (loop && p === n + 1) jump(1);
        update();
    }

    slider.querySelector('.prev').addEventListener('click', function() { go(pos() - 1); });
    slider.querySelector('.next').addEventListener('click', function() { go(pos() + 1); });
    track.addEventListener('scroll', function() { window.requestAnimationFrame(update); });
    if ('onscrollend' in window) {
        track.addEventListener('scrollend', settle);
    } else {
        let t;
        track.addEventListener('scroll', function() { clearTimeout(t); t = setTimeout(settle, 150); });
    }
    window.addEventListener('resize', function() { jump(last); });
    jump(offset);
    update();
});

// Render PDFs (เกียรติบัตร, infographic, workflow) onto canvas with PDF.js
// ไฟล์เดียวกันโหลดครั้งเดียว แม้จะมีหลาย canvas (รวมรูปก๊อปของ slider)
// เลือกหน้าที่จะแสดงด้วย data-page (ไม่ใส่ = หน้า 1)
(function() {
    const canvases = document.querySelectorAll('canvas.pdf-cert');
    if (!canvases.length) return;
    const lib = window.pdfjsLib;
    if (!lib) {
        canvases.forEach(function(c) { c.parentElement.classList.add('pdf-failed'); });
        return;
    }
    lib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

    // เปิดไฟล์ตรงจากเครื่อง (ดับเบิลคลิก index.html = file://) browser ไม่ยอมให้อ่าน PDF โดยตรง
    // จึงโหลดข้อมูล PDF ที่ฝังไว้ใน assets/pdf-data/<ชื่อไฟล์>.js ด้วยแท็ก <script> แทน
    // ส่วนบนเว็บจริง (http/https เช่น GitHub Pages) อ่านไฟล์ PDF ตรงตามปกติ
    const isLocalFile = location.protocol === 'file:';
    function loadPdf(url) {
        if (!isLocalFile) return lib.getDocument(url).promise;
        return new Promise(function(resolve, reject) {
            const s = document.createElement('script');
            s.src = url.replace(/^assets\/(.*)\.pdf$/, 'assets/pdf-data/$1.js');
            s.onload = function() {
                const b64 = window.PDF_DATA && window.PDF_DATA[url];
                if (!b64) return reject(new Error('no embedded data for ' + url));
                const bin = atob(b64);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                resolve(lib.getDocument({ data: bytes }).promise);
            };
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    const docs = {};
    canvases.forEach(function(canvas) {
        const url = canvas.dataset.pdf;
        if (!docs[url]) docs[url] = loadPdf(url);
        docs[url]
            .then(function(pdf) { return pdf.getPage(parseInt(canvas.dataset.page, 10) || 1); })
            .then(function(page) {
                const viewport = page.getViewport({ scale: 2 });
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                return page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
            })
            .catch(function() { canvas.parentElement.classList.add('pdf-failed'); });
    });
})();

// คลิปวิดีโอ: YouTube ไม่ยอมเล่นวิดีโอที่ฝังในหน้าที่เปิดตรงจากเครื่อง (file://)
// ตอนเปิดจาก file:// จึงทำแบบนี้แทน
//   1) ถ้ามีไฟล์ assets/video.mp4 ในเครื่อง เล่นไฟล์นั้นในหน้าเลย (ไม่ต้องไป YouTube)
//   2) ถ้าไม่มีไฟล์ แสดงภาพหน้าปกคลิป กดแล้วเปิดใน YouTube
// บนเว็บจริง (GitHub Pages) ใช้ YouTube embed เล่นในหน้าตามปกติ
// หมายเหตุ: assets/video.mp4 อยู่ใน .gitignore ไม่ถูกส่งขึ้น GitHub เพราะใหญ่เกิน 100 MB
(function() {
    if (location.protocol !== 'file:') return;
    const LOCAL_VIDEO = 'assets/video.mp4';

    document.querySelectorAll('.video-box iframe').forEach(function(frame) {
        const m = frame.src.match(/embed\/([\w-]{6,})/);
        const id = m ? m[1] : null;
        const poster = id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : '';

        function showYoutubeLink(target) {
            if (!id) return;
            const a = document.createElement('a');
            a.className = 'video-fallback';
            a.href = 'https://www.youtube.com/watch?v=' + id;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.setAttribute('aria-label', 'เปิดคลิปใน YouTube');
            a.innerHTML =
                '<img src="' + poster + '" alt="">' +
                '<span class="video-play"><i class="fas fa-play"></i></span>' +
                '<span class="video-note">กดเพื่อดูคลิปใน YouTube</span>';
            target.replaceWith(a);
        }

        const video = document.createElement('video');
        video.className = 'video-local';
        video.controls = true;
        video.preload = 'metadata';
        video.playsInline = true;
        if (poster) video.poster = poster;
        video.setAttribute('aria-label', frame.title || 'คลิปวิดีโอ');
        // ไม่มีไฟล์ในเครื่อง หรือ browser เล่นไฟล์นี้ไม่ได้ -> กลับไปใช้ลิงก์ YouTube
        video.addEventListener('error', function() { showYoutubeLink(video); });
        video.src = LOCAL_VIDEO;
        frame.replaceWith(video);
    });
})();
