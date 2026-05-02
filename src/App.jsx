import { useState, useEffect, useRef, useCallback } from 'react'
import { flushSync } from 'react-dom'
import './App.css'

// ─── SVG Icon paths ────────────────────────────────────────────────────────────
const ICONS = {
  hand:      `<polyline points="16 12 16 8 16 4.5a1.5 1.5 0 0 0-3 0V12"/><path d="M13 8a1.5 1.5 0 0 0-3 0v2M10 8.5a1.5 1.5 0 0 0-3 0V12"/><path d="M7 10.5V12a5 5 0 0 0 5 5h0a5 5 0 0 0 5-5V8"/><line x1="16" y1="4.5" x2="16" y2="4.5"/>`,
  bandage:   `<path d="M10.5 7.5 7 11"/><path d="M13.5 10.5 17 7"/><path d="M8 16l3-3"/><path d="M16 8l-3 3"/><rect x="5" y="5" width="14" height="14" rx="4" transform="rotate(-45 12 12)"/>`,
  activity:  `<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>`,
  heart:     `<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`,
  brain:     `<path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.44-4.14Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.44-4.14Z"/>`,
  home:      `<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
  syringe:   `<path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/>`,
  ambulance: `<path d="M10 10H6"/><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.684-.948l-1.923-.641a1 1 0 0 1-.578-.502l-1.539-3.076A1 1 0 0 0 16.382 8H14"/><path d="M8 8v4"/><path d="M9 18h6"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>`,
}

const SPRING        = 'cubic-bezier(0.22, 1, 0.36, 1)'
const SPRING_SNAPPY = 'cubic-bezier(0.34, 1.4, 0.64, 1)'

// ─── Translations ─────────────────────────────────────────────────────────────
const T = {
  en: {
    dir: 'ltr',
    nav: ['Home','Services','Experience','Education','References','Gallery','Contact'],
    navIds: ['hero','services','experience','education','references','gallery','contact'],
    hero: { title:'Physiotherapist & Paramedic', name:'Abdullah S.F. Kasim', bio:'Experienced physiotherapist and paramedic specializing in orthopedic, neurological, pediatric, cardiopulmonary, and geriatric rehabilitation. Skilled in manual therapy, taping, functional massage, and home physiotherapy.', cta:'Contact Me', cv:'Download CV' },
    sections: { services:'Services', servicesSub:'Comprehensive physiotherapy & paramedic expertise', experience:'Work Experience', experienceSub:'Professional journey in healthcare', education:'Education', educationSub:'Academic background & qualifications', references:'References', referencesSub:'Trusted by professionals', gallery:'Gallery', gallerySub:'Moments from clinical practice', contact:'Contact', contactSub:'Get in touch' },
    services: [
      { title:'Manual Therapy',     desc:'Hands-on techniques to mobilize joints, reduce pain, and restore movement.',              icon:'hand' },
      { title:'Taping (Bantlama)',  desc:'Kinesio and rigid taping for injury support, pain relief, and performance.',             icon:'bandage' },
      { title:'Exercise Therapy',   desc:'Individualized therapeutic exercise programs for strength and function.',                 icon:'activity' },
      { title:'Functional Massage', desc:'Deep tissue and functional massage targeting soft tissue dysfunction.',                   icon:'heart' },
      { title:'Sensory Integration',desc:'Specialized therapy for sensory processing disorders, primarily pediatric.',             icon:'brain' },
      { title:'Home Physiotherapy', desc:"Mobile physiotherapy services delivered in the patient's home.",                        icon:'home' },
      { title:'IV Line & Injection',desc:'Paramedic-level intravenous line placement and medication administration.',              icon:'syringe' },
      { title:'Emergency Red Zone', desc:'Advanced emergency care in critical, high-acuity clinical environments.',                icon:'ambulance' },
    ],
    experience: [
      { role:'Physiotherapist',                    org:'Prof. Dr. Kamil Yazıcıoğlu Physical Therapy Clinic',    loc:'Ankara', period:'Feb 2026 – Mar 2026' },
      { role:'Physiotherapist',                    org:'Burdur State Hospital',                                  loc:'Burdur', period:'Jan 2025 – Jan 2026' },
      { role:'Physiotherapist',                    org:'SBU Gaziler Physical Therapy & Rehabilitation Hospital', loc:'Ankara', period:'Aug 2024 – Oct 2024' },
      { role:'Health Tourism Interpreter',         org:'Freelance',                                              loc:'Ankara', period:'Sep 2023 – Jul 2024' },
      { role:'Interpreter / Turkish Asst. Teacher',org:'Erdem Akademi Ltd.',                                     loc:'Ankara', period:'Jan 2018 – Nov 2021' },
      { role:'Paramedic Intern (Red Zone)',         org:'Dışkapı Training & Research Hospital',                  loc:'Ankara', period:'Jul 2018 – Oct 2018' },
      { role:'Paramedic Intern (Red Zone + Blood)', org:'Gülhane Training & Research Hospital',                  loc:'Ankara', period:'Jan 2019 – Oct 2019' },
    ],
    education: [
      { degree:'Paramedic',                       school:'Gülhane University of Health Sciences', loc:'Ankara · 2018–2020', gpa:'GPA: 2.96', note:'' },
      { degree:'Physiotherapy & Rehabilitation',  school:'Mehmet Akif Ersoy University',          loc:'Burdur · 2021–2026', gpa:'GPA: 2.87', note:'Joint program: Gülhane University (Ankara) & Mehmet Akif Ersoy University (Burdur)' },
    ],
    references: [
      { name:'Turan Orak',             title:'General Manager',           org:'Arma Ltd.',                              phone:'05425944147' },
      { name:'Prof. Dr. Onur Genç',    title:'Head of Thoracic Surgery',  org:'Gülhane Training & Research Hospital',   phone:'+90 533 724 79 04' },
      { name:'Prof. Dr. Kamil Yazıcıoğlu', title:'Physical Therapy Specialist', org:'Physical Therapy Clinic',         phone:'+90 532 500 29 59' },
      { name:'Ecz. Tolga Nur Genç',   title:'Pharmacist',                org:'Tolganur Eczanesi',                      phone:'+90 544 412 73 92' },
    ],
    contact: { wa:'Chat on WhatsApp', email:'Send Email', addr:'Address', addrText:'Köşk Mah. Kozluca Sokak No 15/12, Keçiören, Ankara', namePh:'Your Name', phonePh:'Phone Number', msgPh:'Your Message', send:'Send Message', sent:'Message Sent ✓' },
    footer: { meta:"DOB: 01-06-1993 | Kirkuk · Driver's License: B | Exempt from military service", copy:'© 2026 Abdullah S.F. Kasim. All rights reserved.' },
  },
  tr: {
    dir: 'ltr',
    nav: ['Ana Sayfa','Hizmetler','Deneyim','Eğitim','Referanslar','Galeri','İletişim'],
    navIds: ['hero','services','experience','education','references','gallery','contact'],
    hero: { title:'Fizyoterapist & Paramedik', name:'Abdullah S.F. Kasim', bio:'Ortopedik, nörolojik, pediatrik, kardiyopulmoner ve geriyatrik rehabilitasyon alanlarında uzmanlaşmış deneyimli bir fizyoterapist ve paramedik. Manuel terapi, bantlama, fonksiyonel masaj ve ev fizyoterapisi konularında yetkin.', cta:'İletişime Geç', cv:'CV İndir' },
    sections: { services:'Hizmetler', servicesSub:'Kapsamlı fizyoterapi ve paramedik uzmanlığı', experience:'İş Deneyimi', experienceSub:'Sağlık alanındaki profesyonel yolculuk', education:'Eğitim', educationSub:'Akademik geçmiş ve nitelikler', references:'Referanslar', referencesSub:'Profesyoneller tarafından güvenilen', gallery:'Galeri', gallerySub:'Klinik pratiğten anlar', contact:'İletişim', contactSub:'Bize Ulaşın' },
    services: [
      { title:'Manuel Terapi',          desc:'Eklemleri harekete geçirmek, ağrıyı azaltmak ve hareketi geri kazandırmak için el teknikleri.', icon:'hand' },
      { title:'Bantlama (Taping)',       desc:'Yaralanma desteği, ağrı kesme ve performans için kinezyolojik ve rijit bantlama.',              icon:'bandage' },
      { title:'Egzersiz Terapisi',       desc:'Güç ve işlev için kişiselleştirilmiş terapötik egzersiz programları.',                          icon:'activity' },
      { title:'Fonksiyonel Masaj',       desc:'Yumuşak doku disfonksiyonunu hedefleyen derin doku ve fonksiyonel masaj.',                       icon:'heart' },
      { title:'Duyusal Entegrasyon',     desc:'Ağırlıklı olarak pediatrik, duyusal işleme bozuklukları için özel terapi.',                      icon:'brain' },
      { title:'Ev Fizyoterapisi',        desc:'Hastanın evinin konforunda sunulan mobil fizyoterapi hizmetleri.',                               icon:'home' },
      { title:'IV Hat & Enjeksiyon',     desc:'Paramedik düzeyinde intravenöz hat yerleştirme ve ilaç uygulaması.',                            icon:'syringe' },
      { title:'Acil Kırmızı Alan',       desc:'Kritik, yüksek yoğunluklu klinik ortamlarda gelişmiş acil bakım.',                             icon:'ambulance' },
    ],
    experience: [
      { role:'Fizyoterapist',                         org:'Prof. Dr. Kamil Yazıcıoğlu Fizik Tedavi Kliniği',         loc:'Ankara', period:'Şub 2026 – Mar 2026' },
      { role:'Fizyoterapist',                         org:'Burdur Devlet Hastanesi',                                  loc:'Burdur', period:'Oca 2025 – Oca 2026' },
      { role:'Fizyoterapist',                         org:'SBU Gaziler Fizik Tedavi ve Rehabilitasyon Hastanesi',     loc:'Ankara', period:'Ağu 2024 – Eki 2024' },
      { role:'Sağlık Turizmi Tercümanı',              org:'Serbest',                                                  loc:'Ankara', period:'Eyl 2023 – Tem 2024' },
      { role:'Tercüman / Türkçe Yrd. Öğretmen',       org:'Erdem Akademi Ltd.',                                       loc:'Ankara', period:'Oca 2018 – Kas 2021' },
      { role:'Paramedik Stajyeri (Kırmızı Alan)',      org:'Dışkapı Eğitim ve Araştırma Hastanesi',                   loc:'Ankara', period:'Tem 2018 – Eki 2018' },
      { role:'Paramedik Stajyeri (Kırmızı + Kan)',     org:'Gülhane Eğitim ve Araştırma Hastanesi',                   loc:'Ankara', period:'Oca 2019 – Eki 2019' },
    ],
    education: [
      { degree:'Paramediklik',                    school:'Gülhane Sağlık Bilimleri Üniversitesi', loc:'Ankara · 2018–2020', gpa:'GNO: 2.96', note:'' },
      { degree:'Fizyoterapi ve Rehabilitasyon',   school:'Mehmet Akif Ersoy Üniversitesi',         loc:'Burdur · 2021–2026', gpa:'GNO: 2.87', note:'Ortak program: Gülhane Üniversitesi (Ankara) & Mehmet Akif Ersoy Üniversitesi (Burdur)' },
    ],
    references: [
      { name:'Turan Orak',             title:'Genel Müdür',              org:'Arma Ltd.',                                      phone:'05425944147' },
      { name:'Prof. Dr. Onur Genç',    title:'Göğüs Cerrahisi Başkanı', org:'Gülhane Eğitim ve Araştırma Hastanesi',          phone:'+90 533 724 79 04' },
      { name:'Prof. Dr. Kamil Yazıcıoğlu', title:'Fizik Tedavi Uzmanı', org:'Fizik Tedavi Kliniği',                          phone:'+90 532 500 29 59' },
      { name:'Ecz. Tolga Nur Genç',   title:'Eczacı',                   org:'Tolganur Eczanesi',                               phone:'+90 544 412 73 92' },
    ],
    contact: { wa:"WhatsApp'tan Yaz", email:'E-posta Gönder', addr:'Adres', addrText:'Köşk Mah. Kozluca Sokak No 15/12, Keçiören, Ankara', namePh:'Adınız', phonePh:'Telefon Numaranız', msgPh:'Mesajınız', send:'Mesaj Gönder', sent:'Mesaj Gönderildi ✓' },
    footer: { meta:'Doğum: 01-06-1993 | Kerkük · Ehliyet: B | Askerlikten muaf', copy:'© 2026 Abdullah S.F. Kasim. Tüm hakları saklıdır.' },
  },
  ar: {
    dir: 'rtl',
    nav: ['الرئيسية','الخدمات','الخبرة','التعليم','المراجع','المعرض','التواصل'],
    navIds: ['hero','services','experience','education','references','gallery','contact'],
    hero: { title:'فيزيوثيرابيست ومسعف', name:'عبدالله س.ف. قاسم', bio:'فيزيوثيرابيست ومسعف ذو خبرة متخصص في إعادة التأهيل العظمي والعصبي والأطفال والرئوي القلبي وكبار السن. متمكن من العلاج اليدوي، والتثبيت، والتدليك الوظيفي، والعلاج الطبيعي المنزلي.', cta:'تواصل معي', cv:'تحميل السيرة الذاتية' },
    sections: { services:'الخدمات', servicesSub:'خبرة شاملة في العلاج الطبيعي والإسعاف', experience:'الخبرة المهنية', experienceSub:'المسيرة المهنية في الرعاية الصحية', education:'التعليم', educationSub:'الخلفية الأكاديمية والمؤهلات', references:'المراجع', referencesSub:'موثوق من قِبل المحترفين', gallery:'المعرض', gallerySub:'لحظات من الممارسة السريرية', contact:'التواصل', contactSub:'تواصل معنا' },
    services: [
      { title:'العلاج اليدوي',           desc:'تقنيات يدوية لتحريك المفاصل وتخفيف الألم واستعادة الحركة.',                  icon:'hand' },
      { title:'التثبيت (Bantlama)',       desc:'تثبيت حركي وصلب لدعم الإصابات وتخفيف الألم وتحسين الأداء.',                 icon:'bandage' },
      { title:'العلاج بالتمارين',        desc:'برامج تمارين علاجية فردية لتعزيز القوة والوظيفة.',                           icon:'activity' },
      { title:'التدليك الوظيفي',         desc:'تدليك عميق ووظيفي يستهدف خلل الأنسجة الرخوة.',                              icon:'heart' },
      { title:'التكامل الحسي',           desc:'علاج متخصص لاضطرابات المعالجة الحسية، بشكل رئيسي للأطفال.',                 icon:'brain' },
      { title:'العلاج الطبيعي المنزلي', desc:'خدمات العلاج الطبيعي المتنقلة في منزل المريض.',                              icon:'home' },
      { title:'الوصول الوريدي والحقن',  desc:'وضع الخط الوريدي وإعطاء الأدوية على مستوى المسعف.',                          icon:'syringe' },
      { title:'رعاية الطوارئ الحمراء',  desc:'رعاية طارئة متقدمة في البيئات السريرية الحرجة.',                             icon:'ambulance' },
    ],
    experience: [
      { role:'فيزيوثيرابيست',           org:'عيادة د. كامل يازيجيوغلو للعلاج الطبيعي',              loc:'أنقرة', period:'فبراير 2026 – مارس 2026' },
      { role:'فيزيوثيرابيست',           org:'مستشفى بوردور الحكومي',                                  loc:'بوردور', period:'يناير 2025 – يناير 2026' },
      { role:'فيزيوثيرابيست',           org:'مستشفى غازيلر للعلاج الطبيعي وإعادة التأهيل',           loc:'أنقرة', period:'أغسطس 2024 – أكتوبر 2024' },
      { role:'مترجم سياحة صحية',        org:'مستقل',                                                   loc:'أنقرة', period:'سبتمبر 2023 – يوليو 2024' },
      { role:'مترجم / مساعد معلم تركي', org:'Erdem Akademi Ltd.',                                      loc:'أنقرة', period:'يناير 2018 – نوفمبر 2021' },
      { role:'متدرب إسعاف (منطقة حمراء)',org:'مستشفى دشقابي للتدريب والبحث',                          loc:'أنقرة', period:'يوليو 2018 – أكتوبر 2018' },
      { role:'متدرب إسعاف (حمراء + دم)', org:'مستشفى غولهاني للتدريب والبحث',                         loc:'أنقرة', period:'يناير 2019 – أكتوبر 2019' },
    ],
    education: [
      { degree:'مسعف طبي',                          school:'جامعة غولهاني للعلوم الصحية', loc:'أنقرة · 2018–2020', gpa:'المعدل: 2.96', note:'' },
      { degree:'العلاج الطبيعي وإعادة التأهيل',    school:'جامعة محمد عاكف أرصوي',       loc:'بوردور · 2021–2026', gpa:'المعدل: 2.87', note:'برنامج مشترك: جامعة غولهاني (أنقرة) وجامعة محمد عاكف أرصوي (بوردور)' },
    ],
    references: [
      { name:'توران أوراك',            title:'المدير العام',              org:'Arma Ltd.',                              phone:'05425944147' },
      { name:'أ.د. أونور غنج',        title:'رئيس قسم جراحة الصدر',    org:'مستشفى غولهاني للتدريب والبحث',          phone:'+90 533 724 79 04' },
      { name:'أ.د. كامل يازيجيوغلو', title:'أخصائي العلاج الطبيعي',   org:'عيادة العلاج الطبيعي',                   phone:'+90 532 500 29 59' },
      { name:'صيدلاني تولغا نور غنج', title:'صيدلاني',                  org:'Tolganur Eczanesi',                      phone:'+90 544 412 73 92' },
    ],
    contact: { wa:'الدردشة عبر واتساب', email:'إرسال بريد إلكتروني', addr:'العنوان', addrText:'Köşk Mah. Kozluca Sokak No 15/12, Keçiören, Ankara', namePh:'اسمك', phonePh:'رقم الهاتف', msgPh:'رسالتك', send:'إرسال الرسالة', sent:'تم الإرسال ✓' },
    footer: { meta:'تاريخ الميلاد: 01-06-1993 | كركوك · رخصة القيادة: B | معفى من الخدمة العسكرية', copy:'© 2026 عبدالله س.ف. قاسم. جميع الحقوق محفوظة.' },
  },
}

// ─── Dot Matrix Canvas ────────────────────────────────────────────────────────
function DotMatrix() {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const DOT_SPACING = 32
    let cols, rows, dots = [], raf
    let mx = window.innerWidth / 2, my = window.innerHeight / 2

    function resize() {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
      cols = Math.ceil(canvas.width  / DOT_SPACING) + 1
      rows = Math.ceil(canvas.height / DOT_SPACING) + 1
      dots = []
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++)
          dots.push({ x: c * DOT_SPACING, y: r * DOT_SPACING, base: Math.random() * 0.18 + 0.04, phase: Math.random() * Math.PI * 2 })
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const now = performance.now() / 1000
      dots.forEach(d => {
        const dist      = Math.hypot(d.x - mx, d.y - my)
        const proximity = Math.max(0, 1 - dist / 260)
        const pulse     = Math.sin(now * 0.7 + d.phase) * 0.04
        const alpha     = Math.min(0.55, d.base + proximity * 0.38 + pulse)
        const r         = 1.2 + proximity * 1.8
        ctx.beginPath()
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(14,154,167,${alpha})`
        ctx.fill()
      })
      raf = requestAnimationFrame(draw)
    }

    const onMove   = e => { mx = e.clientX; my = e.clientY }
    const onResize = () => resize()
    window.addEventListener('mousemove', onMove)
    window.addEventListener('resize', onResize)
    resize()
    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return <canvas ref={canvasRef} id="hero-dots" />
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
function Navbar({ lang, t, onSwitchLang, scrolled, menuOpen, setMenuOpen }) {
  const go = id => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }
  return (
    <>
      <nav id="navbar" className={scrolled ? 'scrolled' : ''}>
        <div className="nav-inner">
          <button className="nav-logo" onClick={() => go('hero')}>
            <span>A.</span>Kasim
          </button>
          <div className="nav-links">
            {t.nav.map((label, i) => (
              <button key={i} onClick={() => go(t.navIds[i])}>{label}</button>
            ))}
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div className="nav-lang">
              {['en','tr','ar'].map(code => (
                <button
                  key={code}
                  className={lang === code ? 'lang-active' : 'lang-inactive'}
                  onClick={() => onSwitchLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button className="nav-burger" onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>
      </nav>
      <div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
        {t.nav.map((label, i) => (
          <button key={i} onClick={() => go(t.navIds[i])}>{label}</button>
        ))}
      </div>
    </>
  )
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
function Hero({ t, onContactClick, onCVClick }) {
  return (
    <section id="hero">
      <DotMatrix />
      <div className="hero-content">
        <div className="photo-wrap blur-in">
          <div className="photo-ring-blur" />
          <div className="photo-ring" />
          <div className="photo-img">
            <img src="photo.jpg" alt="Abdullah S.F. Kasim" onError={e => { e.target.style.display = 'none' }} />
            <div className="photo-fallback">AK</div>
          </div>
        </div>
        <div className="hero-text">
          <div className="hero-badge blur-in d1">{t.hero.title}</div>
          <h1 className="hero-name blur-in d2">
            <span className="grad-text">{t.hero.name}</span>
          </h1>
          <p className="hero-bio blur-in d3">{t.hero.bio}</p>
          <div className="hero-btns blur-in d4">
            <button className="btn-primary" onClick={onContactClick}>{t.hero.cta}</button>
            <button className="btn-ghost"   onClick={onCVClick}>{t.hero.cv}</button>
          </div>
        </div>
      </div>
      <div className="scroll-ind">
        <div className="scroll-ind-track"><div className="scroll-ind-dot" /></div>
      </div>
    </section>
  )
}

// ─── Services Marquee ─────────────────────────────────────────────────────────
function Services({ t }) {
  const doubled = [...t.services, ...t.services]
  return (
    <section className="marquee-section" id="services">
      <div className="marquee-label fade-up" data-stagger="0">
        <h2><em>{t.sections.services}</em></h2>
        <p>{t.sections.servicesSub}</p>
        <div className="sh-bar" />
      </div>
      <div className="marquee-track-wrap">
        <div className="marquee-track">
          {doubled.map((s, i) => (
            <div key={i} className="service-pill">
              <div className="service-icon">
                <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: ICONS[s.icon] || ICONS.activity }} />
              </div>
              <div className="service-title">{s.title}</div>
              <div className="service-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Experience ───────────────────────────────────────────────────────────────
function Experience({ t }) {
  return (
    <section id="experience">
      <div className="container">
        <div className="sh fade-up" data-stagger="0">
          <h2><em>{t.sections.experience}</em></h2>
          <p>{t.sections.experienceSub}</p>
          <div className="sh-bar" />
        </div>
        <div className="tl-wrap">
          <div className="tl-line" />
          {t.experience.map((exp, i) => (
            <div key={i} className="tl-row fade-up" data-stagger={i * 70}>
              <div className="tl-card-wrap">
                <div className="tl-card">
                  <div className="tl-role">{exp.role}</div>
                  <div className="tl-org">{exp.org}</div>
                  <div className="tl-loc">{exp.loc}</div>
                  <span className="tl-period">{exp.period}</span>
                </div>
              </div>
              <div className="tl-dot-col"><div className="tl-dot" /></div>
              <div className="tl-spacer" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Education ────────────────────────────────────────────────────────────────
function Education({ t }) {
  return (
    <section id="education">
      <div className="container">
        <div className="sh fade-up" data-stagger="0">
          <h2><em>{t.sections.education}</em></h2>
          <p>{t.sections.educationSub}</p>
          <div className="sh-bar" />
        </div>
        <div className="edu-grid">
          {t.education.map((ed, i) => (
            <div key={i} className="edu-card fade-up" data-stagger={i * 100}>
              <div className="edu-icon">
                <svg viewBox="0 0 24 24" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" stroke="#0e9aa7" fill="none">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
                  <path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <div>
                <div className="edu-degree">{ed.degree}</div>
                <div className="edu-school">{ed.school}</div>
                <div className="edu-meta">{ed.loc}</div>
                <span className="edu-gpa">{ed.gpa}</span>
                {ed.note && <p className="edu-note">{ed.note}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── References ───────────────────────────────────────────────────────────────
function References({ t }) {
  return (
    <section id="references">
      <div className="container">
        <div className="sh fade-up" data-stagger="0">
          <h2><em>{t.sections.references}</em></h2>
          <p>{t.sections.referencesSub}</p>
          <div className="sh-bar" />
        </div>
        <div className="ref-grid">
          {t.references.map((ref, i) => {
            const initials = ref.name.split(' ').filter(w => w.length > 0).slice(-2).map(w => w[0]).join('')
            return (
              <div key={i} className="ref-card fade-up" data-stagger={i * 80}>
                <div className="ref-avatar">{initials}</div>
                <div className="ref-name">{ref.name}</div>
                <div className="ref-title">{ref.title}</div>
                <div className="ref-org">{ref.org}</div>
                <a href={`tel:${ref.phone}`} className="ref-phone">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                  {ref.phone}
                </a>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ─── Gallery ──────────────────────────────────────────────────────────────────
function Gallery({ t }) {
  return (
    <section id="gallery">
      <div className="container">
        <div className="sh fade-up" data-stagger="0">
          <h2><em>{t.sections.gallery}</em></h2>
          <p>{t.sections.gallerySub}</p>
          <div className="sh-bar" />
        </div>
        <div className="gallery-grid">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="gallery-ph fade-up" data-stagger={i * 50}>
              <svg viewBox="0 0 24 24">
                <rect x="3" y="3" width="18" height="18" rx="2"/>
                <circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              <span>Photo {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── Contact ──────────────────────────────────────────────────────────────────
function Contact({ t }) {
  return (
    <section id="contact">
      <div className="container">
        <div className="sh fade-up" data-stagger="0">
          <h2><em>{t.sections.contact}</em></h2>
          <p>{t.sections.contactSub}</p>
          <div className="sh-bar" />
        </div>
        <div className="contact-links-centered fade-up" data-stagger="80">
          <a href="https://wa.me/905382547704" target="_blank" rel="noopener noreferrer" className="contact-link">
            <div className="contact-link-icon" style={{ background:'linear-gradient(135deg,#25d366,#128c7e)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18a7.995 7.995 0 0 1-4.078-1.121L3.993 20l1.156-3.85A7.96 7.96 0 0 1 4 12c0-4.412 3.588-8 8-8s8 3.588 8 8-3.588 8-8 8z" opacity=".3"/>
              </svg>
            </div>
            <div>
              <div className="contact-link-label">{t.contact.wa}</div>
              <div className="contact-link-sub">+90 538 254 77 04</div>
            </div>
          </a>
          <a href="mailto:aqasi479@gmail.com" className="contact-link">
            <div className="contact-link-icon" style={{ background:'linear-gradient(135deg,#1a6b8a,#0e9aa7)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
            </div>
            <div>
              <div className="contact-link-label">{t.contact.email}</div>
              <div className="contact-link-sub">aqasi479@gmail.com</div>
            </div>
          </a>
          <div className="contact-link" style={{ cursor:'default' }}>
            <div className="contact-link-icon" style={{ background:'rgba(26,107,138,0.15)', border:'1px solid rgba(14,154,167,0.2)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0e9aa7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
            </div>
            <div>
              <div className="contact-link-label">{t.contact.addr}</div>
              <div className="contact-link-sub" style={{ lineHeight:1.6 }}>{t.contact.addrText}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer({ t }) {
  return (
    <footer>
      <div className="footer-logo"><span>A.</span>Kasim</div>
      <div className="footer-meta">{t.footer.meta}</div>
      <div className="footer-div" />
      <div className="footer-copy">{t.footer.copy}</div>
    </footer>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang]       = useState('en')
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const overlayRef     = useRef(null)
  const wrapperRef     = useRef(null)
  const transitionRef  = useRef(false)
  const t = T[lang]

  // html dir + lang attribute
  useEffect(() => {
    document.documentElement.dir  = t.dir
    document.documentElement.lang = lang
  }, [lang, t.dir])

  // Scroll progress bar + navbar scroll state
  useEffect(() => {
    const bar = document.getElementById('scroll-bar')
    const onScroll = () => {
      setScrolled(window.scrollY > 50)
      if (bar) {
        const total = document.documentElement.scrollHeight - window.innerHeight
        bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%'
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // FadeUp IntersectionObserver — reconnect on every lang change so new elements are observed
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const el = entry.target
        obs.unobserve(el)
        const stagger = parseFloat(el.dataset.stagger ?? 0)
        el.animate(
          [
            { opacity:0, transform:'translateY(28px)', filter:'blur(6px)' },
            { opacity:1, transform:'translateY(0)',    filter:'blur(0px)' },
          ],
          { duration:680, delay:stagger, easing:SPRING, fill:'forwards' }
        )
      })
    }, { threshold:0.07, rootMargin:'-32px 0px' })

    document.querySelectorAll('.fade-up').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [lang])

  // WAAPI hover lifts via event delegation
  useEffect(() => {
    const SEL = '.tl-card, .edu-card, .ref-card, .service-pill, .contact-link'
    const onOver = e => {
      const card = e.target.closest(SEL)
      if (!card || card._hovered) return
      card._hovered = true
      card.animate(
        [{ transform:'translateY(0) scale(1)' }, { transform:'translateY(-5px) scale(1.01)' }],
        { duration:220, easing:SPRING_SNAPPY, fill:'forwards' }
      )
    }
    const onOut = e => {
      const card = e.target.closest(SEL)
      if (!card || !card._hovered) return
      card._hovered = false
      card.animate(
        [{ transform:'translateY(-5px) scale(1.01)' }, { transform:'translateY(0) scale(1)' }],
        { duration:260, easing:SPRING, fill:'forwards' }
      )
    }
    document.addEventListener('mouseover', onOver)
    document.addEventListener('mouseout',  onOut)
    return () => {
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('mouseout',  onOut)
    }
  }, [])

  // Language crossfade transition
  const switchLang = useCallback((newLang) => {
    if (newLang === lang || transitionRef.current) return
    transitionRef.current = true

    const overlay = overlayRef.current
    const wrapper = wrapperRef.current
    if (!overlay || !wrapper) {
      flushSync(() => setLang(newLang))
      transitionRef.current = false
      return
    }

    const exitX  = T[newLang].dir === 'rtl' ? '-40px' : '40px'
    const enterX = T[newLang].dir === 'rtl' ? '40px'  : '-40px'

    overlay.style.pointerEvents = 'all'
    overlay.animate(
      [{ opacity:0 }, { opacity:1 }],
      { duration:220, easing:'ease-in', fill:'forwards' }
    ).onfinish = () => {
      wrapper.style.cssText = `transform:translateX(${exitX});opacity:0;filter:blur(8px)`

      // Force synchronous React re-render while page is hidden under overlay
      flushSync(() => setLang(newLang))

      requestAnimationFrame(() => {
        wrapper.style.cssText = `transform:translateX(${enterX});opacity:0;filter:blur(8px)`
        requestAnimationFrame(() => {
          overlay.animate(
            [{ opacity:1 }, { opacity:0 }],
            { duration:320, easing:'ease-out', fill:'forwards' }
          ).onfinish = () => {
            overlay.style.pointerEvents = 'none'
            transitionRef.current = false
          }
          wrapper.animate(
            [
              { opacity:0, transform:`translateX(${enterX})`, filter:'blur(8px)' },
              { opacity:1, transform:'translateX(0)',          filter:'blur(0px)' },
            ],
            { duration:380, easing:SPRING, fill:'forwards' }
          ).onfinish = () => { wrapper.style.cssText = '' }
        })
      })
    }
  }, [lang])

  const goContact = () => document.getElementById('contact')?.scrollIntoView({ behavior:'smooth' })
  const downloadCV = () => {
    const a = document.createElement('a')
    a.href = 'Abdullah_Kasim_CV.pdf'
    a.download = 'Abdullah_Kasim_CV.pdf'
    a.click()
  }

  return (
    <>
      <div id="lang-overlay" ref={overlayRef} />
      <div id="scroll-bar" />
      <Navbar
        lang={lang}
        t={t}
        onSwitchLang={switchLang}
        scrolled={scrolled}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />
      <div ref={wrapperRef}>
        <Hero       t={t} onContactClick={goContact} onCVClick={downloadCV} />
        <Services   t={t} />
        <Experience t={t} />
        <Education  t={t} />
        <References t={t} />
        <Gallery    t={t} />
        <Contact    t={t} />
        <Footer     t={t} />
      </div>
    </>
  )
}
