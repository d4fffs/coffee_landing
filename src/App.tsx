import { useRef, useEffect, useState } from "react"
import { ArrowUp, MapPin, Phone, Clock, Star, ChevronLeft, ChevronRight } from "lucide-react"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { LazyImage } from "@/components/LazyMedia"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import Lenis from "lenis"

gsap.registerPlugin(ScrollTrigger, useGSAP)

// ─── DATA ────────────────────────────────────────────────────────────────────

const menuCategories = [
  {
    cat: "Espresso",
    items: [
      { no: "01", name: "Double Ristretto", origin: "Mandheling", price: "28k", desc: "Dua shot ristretto pekat. Buat yang butuh tendangan langsung." },
      { no: "02", name: "Americano", origin: "Blend House", price: "30k", desc: "Espresso blend diencerkan dengan air panas — bersih dan bold." },
    ]
  },
  {
    cat: "Hot Coffee",
    items: [
      { no: "03", name: "Nusantara Latte", origin: "Toraja", price: "42k", desc: "Espresso Toraja dengan oat milk dan sirup palm sugar. Warm dan naturally sweet." },
      { no: "04", name: "Signature Cappuccino", origin: "Blend House", price: "36k", desc: "Cappuccino klasik dengan microfoam susu segar, latte art on request." },
      { no: "05", name: "Flat White", origin: "Gayo", price: "38k", desc: "Double ristretto dengan susu steamed — creamy, kuat, sedikit lebih kecil." },
    ]
  },
  {
    cat: "Cold Coffee",
    items: [
      { no: "06", name: "Gayo Cold Brew", origin: "Aceh Tengah", price: "38k", desc: "18 jam cold-brew dari biji arabika Gayo. Smooth, sedikit fruity, zero bitterness." },
      { no: "07", name: "Origin Matcha", origin: "Ceremonial Grade", price: "44k", desc: "Matcha premium dengan almond milk dingin. Creamy, earthly, satisfying." },
      { no: "08", name: "Iced Caramel Latte", origin: "Toraja", price: "40k", desc: "Latte dingin dengan caramel homemade dan susu segar — sweet tapi balanced." },
    ]
  },
  {
    cat: "Manual Brew",
    items: [
      { no: "09", name: "Flores Pour Over", origin: "Flores Bajawa", price: "48k", desc: "Single origin V60 — floral, tea-like, cocok buat pagi yang slow." },
      { no: "10", name: "Toraja French Press", origin: "Toraja Sa'dan", price: "45k", desc: "Full immersion French Press — bold, rich body, cocok untuk heavy drinker." },
    ]
  },
]

const whyItems = [
  "Premium Single Origin Beans", "Ethically Sourced Directly From Farmers",
  "Fresh Roasted Every Day", "Cozy & Productive Workspace",
  "Curated Ambient Playlist", "4.9 ★ Rating — 2400+ Reviews",
  "Premium Single Origin Beans", "Ethically Sourced Directly From Farmers",
  "Fresh Roasted Every Day", "Cozy & Productive Workspace",
  "Curated Ambient Playlist", "4.9 ★ Rating — 2400+ Reviews",
]

const galleryItems = [
  "/assets/coffee_hero.png",
  "/assets/coffee_latte.png",
  "/assets/coffee_espresso.png",
  "/assets/coffee_barista.png",
  "/assets/coffee_brew.png",
  "/assets/coffee_origin.png",
]

const testimonials = [
  { name: "Aditya R.", loc: "Jakarta Selatan", stars: 5, q: "Best place to work remotely. Kopinya enak dan suasananya bikin betah seharian. Pasti balik lagi." },
  { name: "Sari W.", loc: "Bandung", stars: 5, q: "Gayo Cold Brew-nya beneran beda. Smooth, nggak pahit, dan perfect buat yang nggak suka kopi strong." },
  { name: "Bima K.", loc: "Jakarta Pusat", stars: 5, q: "Flores Pour Over rasanya seperti sedang minum teh tapi ini kopi. Worth every penny, seriously." },
  { name: "Nadia F.", loc: "Depok", stars: 5, q: "Tempatnya cozy, musiknya pas, baristanya friendly. Ini coffee shop favorit aku sekarang." },
]

const stats = [
  { num: 5, suffix: "+", label: "Tahun" },
  { num: 50, suffix: "+", label: "Jenis Kopi" },
  { num: 12, suffix: "K+", label: "Pelanggan" },
  { num: 4.9, suffix: "★", label: "Rating" },
]

const hours = [
  { day: "Senin — Jumat", time: "07.00 – 22.00" },
  { day: "Sabtu", time: "08.00 – 23.00" },
  { day: "Minggu", time: "09.00 – 21.00" },
]

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const container = useRef<HTMLDivElement>(null)
  const [showTop, setShowTop] = useState(false)
  const [tIdx, setTIdx] = useState(0)
  const [activeMenuIdx, setActiveMenuIdx] = useState(0)
  const lenisRef = useRef<Lenis | null>(null)

  // Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true, wheelMultiplier: 0.85, touchMultiplier: 2,
    })
    lenisRef.current = lenis

    let raf: number
    const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
    raf = requestAnimationFrame(loop)

    const onAnchor = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a")
      if (a?.hash?.startsWith("#")) {
        const el = document.querySelector(a.hash)
        if (el) { e.preventDefault(); lenis.scrollTo(el as HTMLElement, { duration: 2 }) }
      }
    }
    const onScroll = () => setShowTop(window.scrollY > 500)

    document.addEventListener("click", onAnchor)
    window.addEventListener("scroll", onScroll)
    return () => { lenis.destroy(); cancelAnimationFrame(raf); document.removeEventListener("click", onAnchor); window.removeEventListener("scroll", onScroll) }
  }, [])

  // Cursor GSAP tracking
  useEffect(() => {
    const ring = document.querySelector(".cursor-ring") as HTMLElement
    const dot  = document.querySelector(".cursor-dot")  as HTMLElement
    if (!ring || !dot) return

    const move = (e: MouseEvent) => {
      gsap.to(ring, { x: e.clientX, y: e.clientY, duration: 0.45, ease: "power2.out" })
      gsap.to(dot,  { x: e.clientX, y: e.clientY, duration: 0.08 })
    }

    const onEnter = () => gsap.to(ring, { scale: 3, opacity: 0.5, duration: 0.3, ease: "power2.out" })
    const onLeave = () => gsap.to(ring, { scale: 1, opacity: 1,   duration: 0.3, ease: "power2.out" })

    window.addEventListener("mousemove", move)
    document.querySelectorAll("a, button").forEach(el => {
      el.addEventListener("mouseenter", onEnter)
      el.addEventListener("mouseleave", onLeave)
    })

    return () => {
      window.removeEventListener("mousemove", move)
      document.querySelectorAll("a, button").forEach(el => {
        el.removeEventListener("mouseenter", onEnter)
        el.removeEventListener("mouseleave", onLeave)
      })
    }
  }, [])

  // ── GSAP ────────────────────────────────────────────────────────────────────
  useGSAP(() => {
    const mm = gsap.matchMedia()

    // ── Scroll progress bar
    gsap.to(".scroll-prog", { width: "100%", ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0 } })

    // ── Hero: pin + video parallax
    mm.add("(min-width: 768px)", () => {
      const htl = gsap.timeline({
        scrollTrigger: { trigger: ".sec-hero", start: "top top", end: "+=90%", pin: true, scrub: true }
      })
      htl
        .to(".hero-img", { scale: 1.1, filter: "blur(8px) brightness(0.45)", ease: "none" }, 0)
        .to(".hero-words", { y: -100, opacity: 0, ease: "none" }, 0)
    })

    // ── Hero text: reveal on load
    if (document.querySelector(".hero-line")) {
      gsap.from(".hero-line", {
        y: "115%", opacity: 0, duration: 1.2, ease: "power4.out",
        stagger: 0.12, delay: 0.25,
      })
    }

    // ── Generic: line reveals on scroll
    gsap.utils.toArray<HTMLElement>(".reveal-line").forEach(el => {
      gsap.fromTo(el,
        { y: "108%", opacity: 0 },
        { y: "0%", opacity: 1, duration: 1.1, ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none reverse" }
        }
      )
    })

    // ── Section clip-path curtain reveal
    gsap.utils.toArray<HTMLElement>(".sec-reveal").forEach(sec => {
      const inner = sec.querySelector(".sec-inner")
      if (!inner) return
      gsap.fromTo(inner,
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "power4.inOut",
          scrollTrigger: { trigger: sec, start: "top 80%", toggleActions: "play none none reverse" }
        }
      )
    })

    // ── Menu items: stagger slide from right
    gsap.fromTo(".menu-row",
      { x: 60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: "#menu", start: "top 75%", toggleActions: "play none none reverse" }
      }
    )

    // ── About image parallax
    mm.add("(min-width: 768px)", () => {
      gsap.to(".about-img", {
        y: -60, ease: "none",
        scrollTrigger: { trigger: "#about", start: "top bottom", end: "bottom top", scrub: 1.5 }
      })
    })

    // ── Stats count-up
    gsap.utils.toArray<HTMLElement>(".stat-num").forEach(el => {
      const end = parseFloat(el.dataset.val || "0")
      const isFloat = end % 1 !== 0
      ScrollTrigger.create({
        trigger: el, start: "top 85%", once: true,
        onEnter: () => gsap.to({ val: 0 }, {
          val: end, duration: 1.8, ease: "power2.out",
          onUpdate: function () {
            el.textContent = isFloat
              ? this.targets()[0].val.toFixed(1)
              : Math.round(this.targets()[0].val).toString()
          }
        })
      })
    })

    // ── Gallery: per-image clip-path stagger
    gsap.utils.toArray<HTMLElement>(".gal-item").forEach((item, i) => {
      gsap.fromTo(item,
        { clipPath: "inset(0 100% 0 0)", opacity: 0 },
        { clipPath: "inset(0 0% 0 0)", opacity: 1, duration: 1, ease: "power3.inOut",
          delay: i * 0.08,
          scrollTrigger: { trigger: "#gallery", start: "top 78%", toggleActions: "play none none reverse" }
        }
      )
    })

    // ── Testimonial section scale
    gsap.fromTo(".testimonial-block",
      { scale: 0.94, opacity: 0, filter: "blur(10px)" },
      { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "power3.out",
        scrollTrigger: { trigger: "#reviews", start: "top 80%", toggleActions: "play none none reverse" }
      }
    )

    // ── Reservation: text rise
    gsap.fromTo(".res-text > *",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: "#reservation", start: "top 78%", toggleActions: "play none none reverse" }
      }
    )

    // ── Location: columns slide in from sides
    gsap.fromTo(".loc-left",
      { x: -60, opacity: 0 },
      { x: 0, opacity: 1, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: "#location", start: "top 80%", toggleActions: "play none none reverse" }
      }
    )
    gsap.fromTo(".loc-right",
      { x: 60, opacity: 0 },
      { x: 0, opacity: 1, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: "#location", start: "top 80%", toggleActions: "play none none reverse" }
      }
    )

    // ── Contact form fade up
    gsap.fromTo(".contact-form",
      { y: 50, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.1, ease: "power3.out",
        scrollTrigger: { trigger: "#contact", start: "top 82%", toggleActions: "play none none reverse" }
      }
    )

    const load = () => setTimeout(() => ScrollTrigger.refresh(), 300)
    window.addEventListener("load", load)
    return () => { window.removeEventListener("load", load); mm.revert() }
  }, { scope: container })

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div ref={container} className="bg-background min-h-screen text-foreground overflow-hidden selection:bg-primary/20">

      {/* Scroll bar */}
      <div className="fixed top-0 left-0 w-full h-[2px] z-[100] pointer-events-none">
        <div className="scroll-prog h-full bg-primary w-0" />
      </div>

      {/* Cursor */}
      <div className="hidden lg:block pointer-events-none">
        <div className="cursor-ring fixed top-0 left-0 size-9 border border-primary/40 rounded-full z-[9999] -translate-x-1/2 -translate-y-1/2" />
        <div className="cursor-dot fixed top-0 left-0 size-1.5 bg-primary rounded-full z-[9999] -translate-x-1/2 -translate-y-1/2" />
      </div>

      <Navbar />

      {/* ══════════════════════════════════════════
          1. HERO
      ══════════════════════════════════════════ */}
      <section id="hero" className="sec-hero relative h-screen w-full overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0">
          <LazyImage
            src="/assets/coffee_hero.png"
            alt="Kopi Nusantara interior"
            className="hero-img absolute inset-0 w-full h-full object-cover will-change-transform"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/50 to-background" />
        </div>

        <div className="hero-words relative z-10 text-center px-6 max-w-6xl mx-auto pt-20">
          <p className="text-[10px] tracking-[0.55em] uppercase text-primary/80 font-bold mb-5">
            Specialty Coffee · Est. 2019
          </p>

          {/* Line-by-line reveal */}
          <h1 className="font-serif font-black tracking-tighter leading-[0.95] text-[clamp(2.5rem,7vw,7rem)]">
            <span className="line-wrap"><span className="hero-line inline-block">Brewed for</span></span>
            <span className="line-wrap"><span className="hero-line inline-block italic text-primary"> Slow Moments.</span></span>
            <span className="line-wrap"><span className="hero-line inline-block">Crafted for</span></span>
            <span className="line-wrap"><span className="hero-line inline-block"> Good Days.</span></span>
          </h1>

          <p className="hero-line mt-6 text-muted-foreground text-base md:text-lg max-w-xl mx-auto font-serif leading-relaxed">
            Kopi Nusantara — merayakan kekayaan biji kopi lokal<br className="hidden md:block" /> dari Gayo, Toraja, hingga Flores, dalam satu tegukan.
          </p>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          2. MENU
      ══════════════════════════════════════════ */}
      <section id="menu" className="py-32 px-6 md:px-16 border-t border-border/30">
        <div className="max-w-6xl mx-auto">

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <span className="line-wrap block"><span className="reveal-line inline-block text-[10px] tracking-[0.55em] uppercase text-primary font-bold mb-3">Our Menu</span></span>
              <h2 className="font-serif font-black text-5xl md:text-7xl tracking-tighter leading-[0.9]">
                <span className="line-wrap block"><span className="reveal-line inline-block">Signature</span></span>
                <span className="line-wrap block"><span className="reveal-line inline-block">Drinks.</span></span>
              </h2>
            </div>
            <p className="text-muted-foreground max-w-xs text-sm leading-relaxed md:mb-2">
              Semua minuman menggunakan biji single origin atau blend house kami yang dipanggang segar setiap hari.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex overflow-x-auto hide-scrollbar gap-4 mb-10 pb-2">
            {menuCategories.map((cat, i) => (
              <button
                key={i}
                onClick={() => setActiveMenuIdx(i)}
                className={`whitespace-nowrap px-6 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all ${ 
                  activeMenuIdx === i
                    ? "bg-primary text-primary-foreground"
                    : "bg-transparent border border-border/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
              >
                {cat.cat}
              </button>
            ))}
          </div>

          {/* Active Category Items */}
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500" key={activeMenuIdx}>
            <h3 className="text-xs tracking-[0.4em] uppercase text-muted-foreground/50 font-bold mb-6 border-b border-border/20 pb-3">
              {menuCategories[activeMenuIdx].cat}
            </h3>
            <div className="space-y-0">
              {menuCategories[activeMenuIdx].items.map((item) => (
                <div key={item.no} className="group grid grid-cols-[1fr_auto] md:grid-cols-[1fr_1fr_auto] items-start gap-4 py-5 border-b border-border/10 hover:border-primary/20 transition-colors cursor-default">
                  {/* Name + Desc */}
                  <div>
                    <div className="flex items-baseline gap-3 mb-1">
                      <span className="text-[10px] text-muted-foreground/30 font-mono">{item.no}</span>
                      <span className="font-serif font-bold text-lg group-hover:text-primary transition-colors">{item.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground/50 leading-relaxed pl-7 max-w-sm">{item.desc}</p>
                  </div>

                  {/* Origin — hidden on mobile */}
                  <div className="hidden md:flex items-center text-right">
                    <span className="text-xs text-muted-foreground/40 italic self-start pt-1">{item.origin}</span>
                  </div>

                  {/* Price */}
                  <span className="font-serif font-black text-xl text-primary text-right whitespace-nowrap">
                    Rp {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          3. ABOUT
      ══════════════════════════════════════════ */}
      <section id="about" className="relative border-t border-border/30 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[85vh]">

          {/* Image — full bleed half */}
          <div className="sec-reveal relative h-72 lg:h-auto overflow-hidden">
            <div className="sec-inner h-full">
              <LazyImage
                src="/assets/coffee_barista.png"
                alt="Barista Kopi Nusantara"
                className="about-img w-full h-full object-cover will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/30 hidden lg:block" />
            </div>
          </div>

          {/* Text — no cards, pure typography */}
          <div className="flex flex-col justify-center px-8 md:px-16 py-20 lg:py-28">
            <span className="line-wrap block mb-6"><span className="reveal-line inline-block text-[10px] tracking-[0.55em] uppercase text-primary font-bold">About Us</span></span>

            <h2 className="font-serif font-black text-4xl md:text-6xl tracking-tighter leading-[0.9] mb-8">
              <span className="line-wrap block"><span className="reveal-line inline-block">Kopi bukan</span></span>
              <span className="line-wrap block"><span className="reveal-line inline-block">sekadar</span></span>
              <span className="line-wrap block"><span className="reveal-line inline-block italic text-primary">minuman.</span></span>
            </h2>

            <div className="space-y-4 text-muted-foreground leading-relaxed text-base max-w-md">
              <p>
                Sejak 2019, kami bermitra langsung dengan petani kopi di Gayo, Toraja, dan Flores.
                Bukan hanya soal rasa — tapi tentang menghargai orang-orang di balik setiap biji.
              </p>
              <p>
                Setiap batch dipanggang kecil, setiap cangkir diseduh pelan.
                Kami tidak percaya pada kompromi antara kualitas dan kecepatan.
              </p>
            </div>

            {/* Stats — pure numbers, no cards */}
            <div className="grid grid-cols-4 gap-0 mt-14 pt-10 border-t border-border/40">
              {stats.map(s => (
                <div key={s.label}>
                  <div className="font-serif font-black text-3xl md:text-4xl text-foreground counter-num flex items-end gap-0.5">
                    <span className="stat-num" data-val={s.num}>0</span>
                    <span className="text-primary text-2xl">{s.suffix}</span>
                  </div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          4. WHY US — marquee strip (not icon cards)
      ══════════════════════════════════════════ */}
      <section id="why" className="py-24 border-t border-border/30 overflow-hidden">
        <div className="text-center mb-14 px-6">
          <span className="line-wrap block"><span className="reveal-line inline-block text-[10px] tracking-[0.55em] uppercase text-primary font-bold">Why Choose Us</span></span>
          <h2 className="font-serif font-black text-4xl md:text-6xl tracking-tighter mt-4">
            <span className="line-wrap block"><span className="reveal-line inline-block">Mengapa Kami</span></span>
            <span className="line-wrap block"><span className="reveal-line inline-block italic text-primary">Beda.</span></span>
          </h2>
        </div>

        {/* Top marquee */}
        <div className="marquee-wrap py-3 border-y border-border/30">
          <div className="marquee-track">
            {whyItems.map((w, i) => (
              <span key={i} className="inline-flex items-center gap-6 text-sm font-bold tracking-wider text-muted-foreground uppercase shrink-0">
                <span className="w-1 h-1 rounded-full bg-primary inline-block" />
                {w}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom marquee reverse */}
        <div className="marquee-wrap py-3 border-b border-border/30">
          <div className="marquee-track" style={{ animationDirection: "reverse", animationDuration: "22s" }}>
            {[...whyItems].reverse().map((w, i) => (
              <span key={i} className="inline-flex items-center gap-6 text-sm font-bold tracking-wider text-primary/50 uppercase shrink-0">
                <span className="w-1 h-1 rounded-full bg-primary/40 inline-block" />
                {w}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          5. GALLERY
      ══════════════════════════════════════════ */}
      <section id="gallery" className="py-28 border-t border-border/30">
        <div className="px-6 md:px-16 max-w-6xl mx-auto mb-14">
          <span className="line-wrap block"><span className="reveal-line inline-block text-[10px] tracking-[0.55em] uppercase text-primary font-bold mb-3">Gallery</span></span>
          <h2 className="font-serif font-black text-4xl md:text-6xl tracking-tighter leading-[0.9]">
            <span className="line-wrap block"><span className="reveal-line inline-block">Rasakan</span></span>
            <span className="line-wrap block"><span className="reveal-line inline-block italic text-primary">Suasananya.</span></span>
          </h2>
        </div>

        <div className="px-6 md:px-16 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:auto-rows-[260px]">
            {galleryItems.map((src, i) => (
              <div
                key={i}
                className={`gal-item relative overflow-hidden group rounded-xl ${
                  i === 0 ? "md:col-span-2 md:row-span-2 min-h-[350px]" : "min-h-[260px]"
                }`}
              >
                <LazyImage
                  src={src}
                  alt={`Gallery ${i + 1}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 will-change-transform"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          6. TESTIMONIALS
      ══════════════════════════════════════════ */}
      <section id="reviews" className="py-28 px-6 border-t border-border/30">
        <div className="max-w-4xl mx-auto">

          <div className="text-center mb-16">
            <span className="line-wrap block"><span className="reveal-line inline-block text-[10px] tracking-[0.55em] uppercase text-primary font-bold mb-3">Reviews</span></span>
            <div className="flex justify-center gap-1 mt-2">
              {[...Array(5)].map((_, i) => <Star key={i} size={16} className="text-primary fill-primary" />)}
              <span className="text-sm font-bold text-muted-foreground ml-2">4.9 / 5 — 2,400+ ulasan</span>
            </div>
          </div>

          {/* Big typographic quote */}
          <div className="testimonial-block">
            <div className="text-[80px] leading-none text-primary/15 font-serif select-none -mb-4">&ldquo;</div>
            <blockquote className="font-serif text-2xl md:text-4xl font-medium leading-snug text-foreground mb-10 transition-all duration-500">
              {testimonials[tIdx].q}
            </blockquote>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center font-black text-primary">
                {testimonials[tIdx].name[0]}
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">{testimonials[tIdx].name}</p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin size={9} />{testimonials[tIdx].loc}
                </p>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-border/30">
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setTIdx(i)}
                  className={`transition-all duration-300 rounded-full ${i === tIdx ? "w-8 h-2 bg-primary" : "w-2 h-2 bg-border hover:bg-primary/40"}`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => setTIdx(i => (i - 1 + testimonials.length) % testimonials.length)} className="w-10 h-10 rounded-full border border-border/60 flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setTIdx(i => (i + 1) % testimonials.length)} className="w-10 h-10 rounded-full border border-border/60 flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          7. RESERVATION CTA
      ══════════════════════════════════════════ */}
      <section id="reservation" className="relative py-40 px-6 overflow-hidden border-t border-border/30">
        <div className="absolute inset-0">
          <LazyImage src="/assets/coffee_brew.png" alt="Reservasi" className="w-full h-full object-cover opacity-15" />
          <div className="absolute inset-0 bg-background/80" />
        </div>
        <div className="res-text relative z-10 max-w-3xl mx-auto text-center space-y-8">
          <h2 className="font-serif font-black text-5xl md:text-8xl tracking-tighter leading-[0.88]">
            Siap untuk coffee break berikutnya?
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md mx-auto">
            Reservasi meja atau pesan langsung. Kami tunggu kamu di sini.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <a href="#menu" className="px-10 py-4 rounded-full bg-primary text-primary-foreground font-bold text-sm tracking-wide hover:bg-primary/80 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/25">
              Order Now
            </a>
            <a href="#location" className="px-10 py-4 rounded-full border border-foreground/20 text-foreground font-bold text-sm tracking-wide hover:border-foreground/40 hover:bg-white/5 transition-all hover:-translate-y-0.5">
              Find Us
            </a>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          8. LOCATION + HOURS
      ══════════════════════════════════════════ */}
      <section id="location" className="py-28 px-6 md:px-16 border-t border-border/30">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20">

          {/* Left */}
          <div className="loc-left space-y-10">
            <div>
              <span className="text-[10px] tracking-[0.55em] uppercase text-primary font-bold block mb-5">Find Us</span>
              <h2 className="font-serif font-black text-4xl md:text-6xl tracking-tighter leading-[0.9]">
                Kunjungi<br /><span className="italic text-primary">Kami.</span>
              </h2>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-3">Alamat</p>
              <p className="text-foreground leading-relaxed">
                Jl. Kopi Sejati No. 17, Kemang<br />
                Jakarta Selatan, DKI Jakarta 12740
              </p>
              <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 mt-2">
                <MapPin size={12} /> Buka di Google Maps
              </a>
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-3">Kontak</p>
              <div className="space-y-1.5 text-sm">
                <a href="tel:+6221123456" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
                  <Phone size={13} className="text-primary" /> +62 21 123-4567
                </a>
                <a href="https://wa.me/628123456789" className="text-muted-foreground hover:text-primary transition-colors text-xs block pl-5">
                  WhatsApp: +62 812-3456-789
                </a>
                <a href="mailto:hello@kopinusantara.id" className="text-muted-foreground hover:text-primary transition-colors text-xs block pl-5">
                  hello@kopinusantara.id
                </a>
              </div>
            </div>
          </div>

          {/* Right — hours as clean table */}
          <div className="loc-right">
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-8 flex items-center gap-2">
              <Clock size={12} className="text-primary" /> Jam Buka
            </p>
            <div className="divide-y divide-border/30">
              {hours.map(h => (
                <div key={h.day} className="flex justify-between items-center py-5">
                  <span className="font-serif font-black text-xl text-foreground">{h.day}</span>
                  <span className="font-mono text-primary font-bold text-lg">{h.time}</span>
                </div>
              ))}
            </div>

            {/* Map placeholder */}
            <div className="mt-10 rounded-2xl overflow-hidden aspect-video relative">
              <LazyImage src="/assets/coffee_hero.png" alt="Lokasi" className="w-full h-full object-cover opacity-40" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xs font-bold tracking-widest uppercase text-primary border border-primary/30 rounded-full px-4 py-2 bg-background/70 backdrop-blur-sm">
                  Google Maps Embed
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          9. CONTACT
      ══════════════════════════════════════════ */}
      <section id="contact" className="py-28 px-6 border-t border-border/30">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

          <div>
            <span className="line-wrap block"><span className="reveal-line inline-block text-[10px] tracking-[0.55em] uppercase text-primary font-bold mb-5">Get In Touch</span></span>
            <h2 className="font-serif font-black text-4xl md:text-6xl tracking-tighter leading-[0.9] mb-8">
              <span className="line-wrap block"><span className="reveal-line inline-block">Ada</span></span>
              <span className="line-wrap block"><span className="reveal-line inline-block italic text-primary">Pertanyaan?</span></span>
            </h2>
            <p className="text-muted-foreground leading-relaxed text-sm max-w-sm">
              Untuk reservasi, partnership, atau sekadar ingin berbagi cerita — kami senang mendengar dari kamu.
              Respons dalam 24 jam kerja.
            </p>
          </div>

          {/* Form — minimal, not inside a card box */}
          <form className="contact-form space-y-6" onSubmit={e => e.preventDefault()}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {[
                { id: "name", label: "Nama", placeholder: "Nama kamu", type: "text" },
                { id: "email", label: "Email", placeholder: "email@kamu.com", type: "email" },
              ].map(f => (
                <div key={f.id}>
                  <label htmlFor={f.id} className="text-[10px] font-bold tracking-[0.3em] uppercase text-muted-foreground block mb-2">{f.label}</label>
                  <input
                    id={f.id} type={f.type} placeholder={f.placeholder}
                    className="w-full h-11 bg-transparent border-b border-border/60 text-foreground placeholder:text-muted-foreground/40 text-sm focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              ))}
            </div>
            <div>
              <label htmlFor="subject" className="text-[10px] font-bold tracking-[0.3em] uppercase text-muted-foreground block mb-2">Subjek</label>
              <input
                id="subject" type="text" placeholder="Reservasi / Feedback / Partnership"
                className="w-full h-11 bg-transparent border-b border-border/60 text-foreground placeholder:text-muted-foreground/40 text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label htmlFor="message" className="text-[10px] font-bold tracking-[0.3em] uppercase text-muted-foreground block mb-2">Pesan</label>
              <textarea
                id="message" rows={4} placeholder="Ceritakan keperluanmu..."
                className="w-full bg-transparent border-b border-border/60 text-foreground placeholder:text-muted-foreground/40 text-sm focus:outline-none focus:border-primary transition-colors resize-none py-2"
              />
            </div>
            <button
              type="submit"
              className="px-10 py-3.5 rounded-full bg-primary text-primary-foreground font-bold text-sm tracking-wide hover:bg-primary/80 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/20"
            >
              Kirim Pesan
            </button>
          </form>
        </div>
      </section>

      <Footer />

      {/* Scroll to top */}
      <button
        onClick={() => lenisRef.current?.scrollTo(0, { duration: 2 })}
        aria-label="Kembali ke atas"
        className={`fixed bottom-8 right-8 z-[70] size-11 rounded-full bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/30 transition-all duration-500 hover:bg-primary/80 hover:-translate-y-1 ${showTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8 pointer-events-none"}`}
      >
        <ArrowUp size={18} />
      </button>
    </div>
  )
}