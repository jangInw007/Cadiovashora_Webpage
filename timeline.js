// ===== ข้อมูลแผนงาน (แก้ตรงนี้ที่เดียว) =====
// เดือน: 0 = ธ.ค. 2568, 1 = ม.ค. 2569, ... 12 = ธ.ค. 2569, 15 = มี.ค. 2570
// งาน: [ชื่อ, เดือนเริ่ม, สัปดาห์เริ่ม, เดือนจบ, สัปดาห์จบ, % ความคืบหน้า, ผู้รับผิดชอบ]
//   % = 100 คือเสร็จแล้ว / 0-99 คือยังไม่เสร็จ (สถานะคิดจากวันที่ปัจจุบันให้เอง)
//   ผู้รับผิดชอบ: 'c' = จิตรลดา, 'r' = รุ่งแสง, 'd' = แพทย์ (ใส่หลายคนได้ เช่น 'cr')
// แบ่งงาน: แก้ตัวอักษรท้ายแต่ละแถวได้เลย
const PHASES = [
    ['ศึกษาเอกสารและจัดเตรียมข้อมูล', [
        ['อบรมจริยธรรมและขอจริยธรรมการวิจัย', 0,1, 0,4, 100, 'cr'],
        ['ทบทวนวรรณกรรมและงานวิจัยที่เกี่ยวข้อง', 1,1, 1,4, 100, 'cr'],
        ['คัดเลือกและรวบรวมข้อมูล EGAT ปัจจัยเสี่ยง ผลตรวจร่างกาย และระดับ TMAO ย้อนหลัง 10 ปี', 2,1, 2,3, 100, 'c'],
        ['ทำความสะอาดข้อมูล จัดการข้อมูลสูญหาย และปรับมาตรฐานข้อมูล (Data Preprocessing)', 2,3, 2,4, 100, 'c']]],
    ['พัฒนาและประเมินโมเดล Machine Learning', [
        ['พัฒนาโมเดล Baseline โดยใช้ตัวแปรพื้นฐานทั่วไป (ไม่มี TMAO)', 3,1, 3,3, 100, 'r'],
        ['พัฒนาโมเดลที่เพิ่มตัวแปร TMAO เปรียบเทียบอัลกอริทึม ปรับจูนพารามิเตอร์ และทำ Cross-validation', 9,1, 9,2, 0, 'r'],
        ['ประเมินประสิทธิภาพโมเดล พร้อมเปรียบเทียบประสิทธิภาพของโมเดล', 9,3, 9,3, 0, 'r']]],
    ['พัฒนาระบบ RAG และ AI Chatbot', [
        ['ออกแบบ Workflow ดึงงานวิจัยจาก PubMed API ผ่าน n8n', 4,3, 5,1, 100, 'c'],
        ['แปลงเอกสารเป็น Vector Embeddings และจัดเก็บใน Vector Database', 5,2, 5,4, 100, 'c'],
        ['เชื่อมต่อ AI Chatbot เข้ากับเว็บแอปพลิเคชัน', 8,4, 8,4, 100, 'c'],
        ['ทดสอบความถูกต้องของคำตอบ', 9,1, 9,2, 0, 'c']]],
    ['ออกแบบ UI/UX และพัฒนาเว็บแอปพลิเคชัน', [
        ['ออกแบบ User Flow, Information Architecture และโครงสร้างหน้าจอหลัก', 6,3, 7,1, 100, 'r'],
        ['เชื่อมต่อโมเดล ML กับ Backend และพัฒนาหน้าแสดงระดับความเสี่ยง', 10,1, 10,1, 0, 'r'],
        ['ทดสอบ Prototype กับผู้ใช้ตัวอย่างและปรับปรุงตามข้อเสนอแนะ', 10,4, 11,1, 0, 'r']]],
    ['นำเสนอความก้าวหน้าและเค้าโครง', [
        ['นำเสนอความก้าวหน้าของโครงการ', 9,3, 9,3, 100, 'cr'],
        ['จัดทำเค้าโครงโครงงาน', 10,2, 10,3, 100, 'cr'],
        ['นำเสนอเค้าโครงโครงงาน', 10,4, 10,4, 0, 'cr']]],
    ['บูรณาการและทดสอบระบบกับผู้ใช้จริง', [
        ['รวมโมเดลพยากรณ์ เว็บแอปพลิเคชัน และ AI Chatbot เป็นระบบเดียว', 11,2, 11,2, 0, 'r'],
        ['ทดสอบการเชื่อมต่อข้อมูลทั้งระบบ (End-to-end Testing)', 11,2, 11,3, 0, 'cr'],
        ['นำระบบไปทดลองใช้กับแพทย์ และปรับปรุงระบบตามคำแนะนำ', 12,1, 12,2, 0, 'cd']]],
    ['สรุปผล จัดทำรายงาน และนำเสนอ', [
        ['จัดทำและตรวจทานรายงานฉบับสมบูรณ์ และจัดเตรียมสื่อนำเสนอ', 14,3, 15,2, 0, 'cr'],
        ['จัดเตรียมสื่อและนำเสนอโครงงาน', 15,3, 15,3, 0, 'cr']]]
];

const PEOPLE = {
    c: { short: 'จิตรลดา', name: 'นางสาวจิตรลดา นิมินรัมย์', role: 'Data · RAG · AI Chatbot', img: 'assets/member1.jpg', crop: 'width:360px; left:-64px; top:0;' },
    r: { short: 'รุ่งแสง', name: 'นายรุ่งแสง กองสุข', role: 'Machine Learning · Web App', img: 'assets/member2.jpg', crop: 'width:360px; left:-78px; top:0;' },
    d: { short: 'แพทย์', name: 'รศ. นพ.วิชัย เส้นทอง', role: 'ที่ปรึกษาร่วม · ทดสอบกับผู้ใช้จริง', img: 'assets/doctor.jpg', crop: 'width:200px; left:0; top:0;' }
};
const STATUS = { done: 'เสร็จแล้ว', doing: 'กำลังทำ', late: 'เลยกำหนด', todo: 'ยังไม่ถึงเวลา' };
const MONTHS = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
const TOTAL = 16;
const TODAY = new Date();
TODAY.setHours(0, 0, 0, 0);

// เดือนที่ 0 = ธ.ค. 2025 ; สัปดาห์ที่ 1-4 = วันที่ 1-7, 8-14, 15-21, 22-สิ้นเดือน
const startDate = (m, w) => new Date(2025, 11 + m, (w - 1) * 7 + 1);
const endDate = (m, w) => w === 4 ? new Date(2025, 12 + m, 0) : new Date(2025, 11 + m, w * 7);
const fmt = d => d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + String(d.getFullYear() + 543).slice(2);
const monthName = m => MONTHS[(m + 11) % 12] + ' ' + String(2568 + Math.floor((m + 11) / 12)).slice(2);

const phases = PHASES.map((p, i) => ({
    name: (i + 1) + '. ' + p[0],
    tasks: p[1].map(t => {
        const start = startDate(t[1], t[2]), end = endDate(t[3], t[4]), pct = t[5];
        // สถานะคิดตามวันที่ปัจจุบัน: ผ่านกำหนดแล้วแต่ยังไม่ครบ 100% = เลยกำหนด (สีแดง)
        const status = pct >= 100 ? 'done' : end < TODAY ? 'late' : (pct > 0 || start <= TODAY) ? 'doing' : 'todo';
        return { name: t[0], t: t, start: start, end: end, pct: pct, who: t[6].split(''), status: status,
                 days: Math.round((end - start) / 86400000) + 1, phase: (i + 1) + '. ' + p[0] };
    })
}));
const all = phases.flatMap(p => p.tasks);
let person = 'all', filter = 'all';

const $ = id => document.getElementById(id);
function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
}
const average = list => list.length ? Math.round(list.reduce((s, t) => s + t.pct, 0) / list.length) : 0;
const period = t => fmt(t.start) + ' – ' + fmt(t.end);
function face(k) {
    const p = PEOPLE[k];
    const wrap = el('span', 'face');
    const photo = el('span', 'avatar photo');
    const img = el('img');
    img.src = p.img; img.alt = ''; img.style.cssText = p.crop;
    photo.append(img);
    wrap.append(photo);
    return wrap;
}
const chips = t => {
    const box = el('span', 'owners');
    t.who.forEach(k => {
        const one = el('span', 'owner');
        one.append(face(k), PEOPLE[k].short);
        box.append(one);
    });
    return box;
};
function progress(pct, cls) {
    const bar = el('span', 'progress ' + (cls || ''));
    const fill = el('i');
    fill.style.width = pct + '%';
    bar.append(fill);
    return bar;
}

function showDetail(t) {
    const d = $('detail');
    d.textContent = '';
    d.classList.add('on');
    d.append(el('strong', '', t.name), el('br'), el('span', 'legend-dot ' + t.status),
        STATUS[t.status] + ' · ' + t.pct + '% · ' + period(t) + ' (' + t.days + ' วัน) · ' + t.phase + ' ', chips(t));
}

// ตำแหน่งวันนี้บนแกนเวลา (หน่วยเป็นเดือน นับจาก ธ.ค. 2568)
function todayPosition() {
    const days = new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 0).getDate();
    return (TODAY.getFullYear() - 2025) * 12 + TODAY.getMonth() - 11 + (TODAY.getDate() - 1) / days;
}

function renderOverview() {
    const count = s => all.filter(t => t.status === s).length;
    const pct = average(all);
    const first = startDate(0, 1), last = endDate(15, 4);
    const passed = Math.round(Math.min(Math.max((TODAY - first) / (last - first), 0), 1) * 100);
    const left = Math.max(Math.round((last - TODAY) / 86400000), 0);

    $('updated').textContent = 'สถานะ ณ วันที่ ' + fmt(TODAY);
    $('ring').style.setProperty('--p', pct);
    $('ring').textContent = pct + '%';
    $('summary').textContent = 'เสร็จ ' + count('done') + ' จาก ' + all.length + ' งาน';
    $('timeText').textContent = 'เวลาผ่านไป ' + passed + '% · เหลือ ' + left + ' วัน';
    $('timeBar').append(progress(passed));
    const ICONS = { done: 'fa-check', doing: 'fa-spinner', late: 'fa-exclamation', todo: 'fa-clock' };
    Object.keys(STATUS).forEach(s => {
        const c = el('button', 'stat-box ' + s);
        const icon = el('span', 'stat-icon');
        icon.innerHTML = '<i class="fas ' + ICONS[s] + '"></i>';
        const num = el('b', '', count(s));
        num.append(el('em', '', ' งาน'));
        c.append(icon, num, el('span', 'stat-label', STATUS[s]), progress(count(s) / all.length * 100));
        c.title = 'กรองเฉพาะงานที่' + STATUS[s];
        // กดการ์ดเพื่อกรองรายการด้านล่าง กดซ้ำเพื่อยกเลิก
        c.onclick = () => setFilter('status', filter === s ? 'all' : s);
        c.dataset.status = s;
        $('counts').append(c);
    });

    Object.entries(PEOPLE).forEach(([k, p]) => {
        const mine = all.filter(t => t.who.includes(k));
        const n = s => mine.filter(t => t.status === s).length;
        const card = el('button', 'person ' + k);
        const top = el('span', 'person-top');
        const avatar = el('span', 'avatar-ring');
        avatar.style.setProperty('--p', average(mine));
        avatar.append(face(k));
        const info = el('span', 'info');
        info.append(el('strong', '', p.name), el('small', '', p.role));
        top.append(avatar, info);
        const line = el('span', 'person-progress');
        line.append(progress(average(mine)), el('em', '', average(mine) + '%'));
        const nums = el('span', 'person-nums');
        [[mine.length, 'ทั้งหมด', ''], [n('done'), 'เสร็จ', 'ok'], [n('late'), 'เลยกำหนด', 'bad']].forEach(([v, label, cls]) => {
            const x = el('span', cls);
            x.append(el('b', '', v), el('small', '', label));
            nums.append(x);
        });
        card.append(top, line, nums);
        card.title = 'ดูเฉพาะงานของ ' + p.short;
        card.onclick = () => setFilter('person', person === k ? 'all' : k);
        card.dataset.person = k;
        $('people').append(card);
    });

    phases.forEach(p => {
        const row = el('div', 'part');
        const pc = average(p.tasks);
        row.append(el('span', '', p.name), progress(pc), el('b', '', pc + '%'));
        $('parts').append(row);
    });
}

function visiblePhases() {
    return phases.map(p => ({ name: p.name, tasks: p.tasks.filter(t =>
        (filter === 'all' || t.status === filter) && (person === 'all' || t.who.includes(person))) }))
        .filter(p => p.tasks.length);
}

function renderGantt() {
    const box = $('gantt');
    box.textContent = '';
    const g = el('div', 'g');
    const head = el('div', 'row months');
    head.append(el('div', 'name', 'การดำเนินงาน'));
    for (let m = 0; m < TOTAL; m++) head.append(el('div', '', monthName(m)));
    g.append(head);
    const weeks = el('div', 'row weeks');
    weeks.append(el('div', 'name', 'สัปดาห์'));
    for (let w = 0; w < TOTAL * 4; w++) weeks.append(el('div', w % 4 === 0 ? 'first' : '', w % 4 + 1));
    g.append(weeks);
    visiblePhases().forEach(p => {
        const ph = el('div', 'row phase');
        ph.append(el('div', 'name', p.name));
        g.append(ph);
        p.tasks.forEach(t => {
            const row = el('div', 'row');
            const name = el('button', 'name', t.name);
            const bar = el('button', 'bar ' + t.status);
            // คอลัมน์ที่ 1 คือชื่องาน แล้วตามด้วยเดือนละ 4 สัปดาห์
            bar.style.gridRow = 1;
            bar.style.gridColumn = (t.t[1] * 4 + t.t[2] + 1) + ' / ' + (t.t[3] * 4 + t.t[4] + 2);
            bar.title = t.name + '\n' + period(t);
            bar.setAttribute('aria-label', t.name + ' ' + period(t) + ' ' + STATUS[t.status]);
            name.onclick = bar.onclick = () => showDetail(t);
            row.append(name, bar);
            g.append(row);
        });
    });
    const pos = todayPosition();
    if (pos >= 0 && pos <= TOTAL) {
        const line = el('div', 'today');
        line.style.left = 'calc(var(--label) + (100% - var(--label)) * ' + (pos / TOTAL) + ')';
        line.title = 'วันนี้';
        g.append(line);
    }
    box.append(g);
}

function renderTimeline() {
    const box = $('timeline');
    box.textContent = '';
    const list = el('div', 't');
    visiblePhases().forEach(p => {
        list.append(el('h3', '', p.name));
        p.tasks.forEach(t => {
            const item = el('button', 'item ' + t.status);
            const info = el('small', '', period(t) + ' · ' + STATUS[t.status] + ' ');
            info.append(chips(t));
            item.append(el('span', '', t.name), info);
            item.onclick = () => showDetail(t);
            list.append(item);
        });
    });
    box.append(list);
}

function renderChecklist() {
    const box = $('checklist');
    box.textContent = '';
    const groups = visiblePhases();
    $('shown').textContent = groups.reduce((sum, p) => sum + p.tasks.length, 0) + ' จาก ' + all.length + ' งาน';
    if (!groups.length) { box.append(el('p', 'empty', 'ไม่มีงานตามตัวกรองนี้')); return; }

    const table = el('table', 'tasks');
    const head = table.createTHead().insertRow();
    ['งาน', 'ผู้รับผิดชอบ', 'เริ่ม', 'สิ้นสุด', 'ระยะเวลา', 'สถานะ', 'ความคืบหน้า'].forEach(x => head.append(el('th', '', x)));

    groups.forEach(p => {
        const body = table.createTBody();
        const whole = phases.find(x => x.name === p.name).tasks;
        const title = body.insertRow();
        title.className = 'section-row';
        const th = el('th');
        th.colSpan = 7;
        th.append(el('span', '', p.name),
            el('em', '', 'เสร็จ ' + whole.filter(t => t.status === 'done').length + '/' + whole.length + ' · ' + average(whole) + '%'));
        title.append(th);

        p.tasks.forEach(t => {
            const row = body.insertRow();
            row.className = t.status;
            const cell = (content, cls) => {
                const td = row.insertCell();
                if (cls) td.className = cls;
                td.append(content);
            };
            const mark = el('span', 'mark');
            mark.innerHTML = t.status === 'done' ? '<i class="fas fa-check"></i>'
                : t.status === 'late' ? '<i class="fas fa-exclamation"></i>' : '';
            const name = el('button', 'task-name', t.name);
            name.onclick = () => showDetail(t);
            const wrap = el('div', 'task-cell');
            wrap.append(mark, name);
            cell(wrap, 'col-task');
            cell(chips(t), 'col-who');
            cell(fmt(t.start), 'col-date');
            cell(fmt(t.end), 'col-date');
            cell(el('span', 'days', t.days + ' วัน'));
            cell(el('span', 'pill', STATUS[t.status]));
            const pct = el('span', 'pct');
            pct.append(progress(t.pct, t.status), el('b', '', t.pct + '%'));
            cell(pct);
        });
    });
    box.append(table);
}

function render() { renderGantt(); renderTimeline(); renderChecklist(); }

function setFilter(kind, value) {
    if (kind === 'person') person = value; else filter = value;
    document.querySelectorAll('[data-kind="' + kind + '"]').forEach(b => b.classList.toggle('on', b.dataset.value === value));
    document.querySelectorAll('.person').forEach(c => c.classList.toggle('on', c.dataset.person === person));
    document.querySelectorAll('.stat-box').forEach(c => c.classList.toggle('on', c.dataset.status === filter));
    render();
}

function addButtons(boxId, kind, entries) {
    [['all', kind === 'person' ? 'ทุกคน' : 'ทุกสถานะ']].concat(entries).forEach(([value, label]) => {
        const b = el('button', value === 'all' ? 'on' : '');
        if (kind === 'status' && value !== 'all') b.append(el('span', 'legend-dot ' + value));
        if (kind === 'person' && value !== 'all') b.append(face(value));
        b.append(label);
        b.dataset.kind = kind;
        b.dataset.value = value;
        b.onclick = () => setFilter(kind, value);
        $(boxId).append(b);
    });
}
addButtons('persons', 'person', Object.entries(PEOPLE).map(([k, p]) => [k, p.short]));
addButtons('filters', 'status', Object.entries(STATUS));
addButtons('persons2', 'person', Object.entries(PEOPLE).map(([k, p]) => [k, p.short]));
addButtons('filters2', 'status', Object.entries(STATUS));

document.querySelectorAll('[data-view]').forEach(b => {
    b.onclick = () => {
        document.querySelectorAll('[data-view]').forEach(x => x.classList.toggle('on', x === b));
        ['gantt', 'timeline'].forEach(id => { $(id).hidden = id !== b.dataset.view; });
    };
});

renderOverview();
render();

/* ===== แอนิเมชันตอนเลื่อนหน้า: การ์ดค่อยๆ ลอยขึ้น ตัวเลขนับขึ้น หลอดค่อยๆ เต็ม ===== */
// ใช้ element.animate() ซึ่งไม่ทิ้งสไตล์ค้างไว้ หัวตาราง sticky และเอฟเฟกต์ hover จึงยังทำงานปกติ
(function () {
    if (!window.IntersectionObserver || !Element.prototype.animate ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const EASE = 'cubic-bezier(.2,.8,.2,1)';

    // ซ่อนไว้ก่อน พอเลื่อนมาถึงค่อยเล่นแอนิเมชันครั้งเดียว
    const actions = new Map();
    const watcher = new IntersectionObserver(entries => {
        let order = 0;
        entries.filter(e => e.isIntersecting).forEach(e => {
            watcher.unobserve(e.target);
            actions.get(e.target)(order++ * 130);
            actions.delete(e.target);
        });
    }, { rootMargin: '0px 0px -22% 0px' });
    // สุดหน้าแล้ว: แสดงชิ้นที่เลื่อนไปไม่ถึงเส้นเริ่ม
    window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
        let order = 0;
        actions.forEach((play, node) => {
            if (!node.getClientRects().length) return;
            watcher.unobserve(node);
            actions.delete(node);
            play(order++ * 130);
        });
    }, { passive: true });

    function reveal(node, after) {
        node.classList.add('pre');
        actions.set(node, delay => {
            node.classList.remove('pre');
            node.animate([{ opacity: 0, transform: 'translateY(70px) scale(.94)' }, { opacity: 1, transform: 'none' }],
                { duration: 850, delay: delay, easing: EASE, fill: 'backwards' });
            if (after) after(delay);
        });
        watcher.observe(node);
    }

    // นับจาก 0 ไปถึงค่าจริง
    function count(end, delay, draw) {
        draw(0);
        let start;
        const step = now => {
            if (start === undefined) start = now + delay;
            const x = Math.min(Math.max((now - start) / 850, 0), 1);
            draw(Math.round(end * (1 - Math.pow(1 - x, 3))));
            if (x < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }
    const countText = (node, delay) => {
        const text = node.firstChild, end = parseInt(text.nodeValue, 10), tail = text.nodeValue.replace(/^\d+/, '');
        count(end, delay, v => { text.nodeValue = v + tail; });
    };
    const fillBars = (root, delay) => root.querySelectorAll('.progress i').forEach((bar, i) => {
        bar.animate([{ width: '0%' }, { width: bar.style.width }],
            { duration: 850, delay: delay + i * 30, easing: EASE, fill: 'backwards' });
    });
    const spinRing = (ring, delay, label) => {
        const end = Number(ring.style.getPropertyValue('--p'));
        count(end, delay, v => {
            ring.style.setProperty('--p', v);
            if (label) ring.textContent = v + '%';
        });
    };

    function growGantt(delay) {
        $('gantt').querySelectorAll('.bar').forEach((bar, i) => {
            bar.animate([{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'scaleX(1)', opacity: 1 }],
                { duration: 600, delay: delay + i * 12, easing: EASE, fill: 'backwards' });
        });
    }
    function revealTimeline() {
        $('timeline').querySelectorAll('h3, .item').forEach(n => reveal(n));
    }

    document.querySelectorAll('.plan .section-header, .plan .title, .filter-bar, .toolbar').forEach(n => reveal(n));
    reveal(document.querySelector('.hero-card'), d => { spinRing($('ring'), d, true); fillBars($('timeBar'), d); });
    document.querySelectorAll('.stat-box').forEach(c => reveal(c, d => { countText(c.querySelector('b'), d); fillBars(c, d); }));
    document.querySelectorAll('.person').forEach(c => reveal(c, d => {
        spinRing(c.querySelector('.avatar-ring'), d);
        c.querySelectorAll('.person-nums b, .person-progress em').forEach(n => countText(n, d));
        fillBars(c, d);
    }));
    reveal($('parts'), d => { fillBars($('parts'), d); $('parts').querySelectorAll('b').forEach(n => countText(n, d)); });
    reveal($('gantt'), growGantt);
    reveal($('checklist'), d => fillBars($('checklist'), d));
    revealTimeline();

    // เมื่อกรองใหม่ หรือสลับ Gantt/Timeline ให้เล่นแอนิเมชันของส่วนที่วาดใหม่
    const draw = render;
    render = function () {
        draw();
        if (!$('gantt').classList.contains('pre')) growGantt(0);
        revealTimeline();
        if (!$('checklist').classList.contains('pre')) {
            $('checklist').querySelectorAll('tbody').forEach((body, i) => {
                body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: i * 40, fill: 'backwards' });
            });
        }
    };
    document.querySelectorAll('[data-view="gantt"]').forEach(b => b.addEventListener('click', () => growGantt(0)));
})();
