import { useRef, useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import { X, Maximize, Minimize, ArrowUp, Play } from "lucide-react"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"
import { LazyImage, LazyVideo } from "@/components/LazyMedia"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export default function App() {
  const container = useRef<HTMLDivElement>(null)
  const teamContainerRef = useRef<HTMLDivElement>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const modalIframeRef = useRef<HTMLIFrameElement>(null)
  const modalContainerRef = useRef<HTMLDivElement>(null)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const lenisRef = useRef<Lenis | null>(null)

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      modalContainerRef.current?.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`)
      })
    } else {
      document.exitFullscreen()
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement)
    const handleScroll = () => setShowScrollTop(window.scrollY > 500)

    if (isModalOpen) {
      lenisRef.current?.stop()
      document.body.style.overflow = 'hidden'
    } else {
      lenisRef.current?.start()
      document.body.style.overflow = ''
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('scroll', handleScroll)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('scroll', handleScroll)
      document.body.style.overflow = ''
    }
  }, [isModalOpen])

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    })

    lenisRef.current = lenis
    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement
      const anchor = target.closest('a')
      if (anchor && anchor.hash && anchor.hash.startsWith('#')) {
        const element = document.querySelector(anchor.hash)
        if (element) {
          e.preventDefault()
          lenis.scrollTo(element as HTMLElement, {
            offset: 0,
            duration: 2.5,
            easing: (t) => 1 === t ? 1 : 1 - Math.pow(2, -10 * t)
          })
        }
      }
    }

    document.addEventListener('click', handleAnchorClick)
    return () => {
      lenis.destroy()
      document.removeEventListener('click', handleAnchorClick)
    }
  }, [])

  // Optimized Drag to Scroll with Momentum
  useEffect(() => {
    const slider = teamContainerRef.current
    if (!slider) return

    let isDown = false
    let startX: number
    let scrollLeft: number
    let velX = 0
    let momentumID: number

    const cancelMomentum = () => cancelAnimationFrame(momentumID)

    const momentumLoop = () => {
      slider.scrollLeft += velX
      velX *= 0.95
      if (Math.abs(velX) > 0.5) {
        momentumID = requestAnimationFrame(momentumLoop)
      } else {
        slider.style.scrollSnapType = "x mandatory"
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      isDown = true
      slider.classList.add("active")
      slider.style.cursor = "grabbing"
      slider.style.scrollSnapType = "none"
      startX = e.pageX - slider.offsetLeft
      scrollLeft = slider.scrollLeft
      cancelMomentum()
    }

    const handleMouseLeave = () => {
      isDown = false
      slider.style.cursor = "grab"
      slider.classList.remove("active")
    }

    const handleMouseUp = () => {
      isDown = false
      slider.style.cursor = "grab"
      slider.classList.remove("active")
      momentumLoop()
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDown) return
      e.preventDefault()
      const x = e.pageX - slider.offsetLeft
      const walk = (x - startX) * 1.5
      const prevScrollLeft = slider.scrollLeft
      slider.scrollLeft = scrollLeft - walk
      velX = slider.scrollLeft - prevScrollLeft
    }

    slider.addEventListener("mousedown", handleMouseDown)
    slider.addEventListener("mouseleave", handleMouseLeave)
    slider.addEventListener("mouseup", handleMouseUp)
    slider.addEventListener("mousemove", handleMouseMove)

    return () => {
      slider.removeEventListener("mousedown", handleMouseDown)
      slider.removeEventListener("mouseleave", handleMouseLeave)
      slider.removeEventListener("mouseup", handleMouseUp)
      slider.removeEventListener("mousemove", handleMouseMove)
      cancelMomentum()
    }
  }, [])

  // --- INTERACTIVE CURSOR & MAGNETIC EFFECTS ---
  useGSAP((_, contextSafe) => {
    if (!contextSafe) return;

    const cursorRing = document.querySelector(".cursor-ring")
    const cursorDot = document.querySelector(".cursor-dot")

    // Smooth Follow Mouse
    const moveCursor = contextSafe((e: MouseEvent) => {
      gsap.to(cursorRing, { x: e.clientX, y: e.clientY, duration: 0.5, ease: "power2.out" })
      gsap.to(cursorDot, { x: e.clientX, y: e.clientY, duration: 0.1 })
    })

    window.addEventListener("mousemove", moveCursor)

    // Magnetic & Hover Interaction
    const interactives = document.querySelectorAll("[data-cursor]")
    interactives.forEach((el) => {
      const target = el as HTMLElement
      const type = target.getAttribute("data-cursor")

      // High Performance QuickSetters for Tilt
      let qX: any, qY: any;

      const onEnter = contextSafe(() => {
        const isBig = type === "big" || type === "blend"
        const isCard = type === "card"

        gsap.to(cursorRing, {
          scale: isBig || isCard ? 4 : 2,
          backgroundColor: isCard ? "transparent" : "white",
          borderColor: isCard ? "rgba(255,255,255,0.8)" : "transparent",
          mixBlendMode: isCard ? "normal" : "difference",
          duration: 0.4,
          ease: "power3.out"
        })
        gsap.to(cursorDot, { scale: 0, opacity: 0, duration: 0.2 })

        if (target.classList.contains("tilt-card")) {
          // Initialize quickTo for buttery smooth 60fps+ tracking
          qX = gsap.quickTo(target, "rotateY", { duration: 0.2, ease: "power2.out" })
          qY = gsap.quickTo(target, "rotateX", { duration: 0.2, ease: "power2.out" })
        }
      })

      const onLeave = contextSafe(() => {
        gsap.to(cursorRing, {
          scale: 1,
          backgroundColor: "transparent",
          borderColor: "rgba(255,255,255,0.2)",
          mixBlendMode: "difference",
          duration: 0.4
        })
        gsap.to(cursorDot, { scale: 1, opacity: 1, duration: 0.3 })
      })

      // Optimized Move Handler
      const onMove = contextSafe((e: MouseEvent) => {
        if (target.hasAttribute("data-magnetic")) {
          const rect = target.getBoundingClientRect()
          const x = (e.clientX - rect.left - rect.width / 2) * 0.4
          const y = (e.clientY - rect.top - rect.height / 2) * 0.4
          gsap.to(target, { x, y, duration: 0.6, ease: "power2.out" })
        }

        // 3D Tilt with QuickTo logic
        if (target.classList.contains("tilt-card")) {
          const rect = target.getBoundingClientRect()
          const x = (e.clientX - rect.left - rect.width / 2) * 0.2
          const y = (e.clientY - rect.top - rect.height / 2) * -0.2

          if (qX && qY) {
            qX(x)
            qY(y)
          }

          // Track Spotlight (if exists)
          const spotlight = target.querySelector(".card-spotlight") as HTMLElement
          if (spotlight) {
            const sx = e.clientX - rect.left
            const sy = e.clientY - rect.top
            gsap.to(spotlight, { x: sx, y: sy, opacity: 0.2, duration: 0.6 })
          }
        }
      })

      const onReset = contextSafe(() => {
        if (target.hasAttribute("data-magnetic")) {
          gsap.to(target, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.3)" })
        }
        if (target.classList.contains("tilt-card")) {
          gsap.to(target, { rotateX: 0, rotateY: 0, duration: 1, ease: "power3.out" })
          const spotlight = target.querySelector(".card-spotlight") as HTMLElement
          if (spotlight) gsap.to(spotlight, { opacity: 0, duration: 0.8 })
        }
      })

      target.addEventListener("mouseenter", onEnter)
      target.addEventListener("mouseleave", onLeave)
      target.addEventListener("mousemove", onMove)
      target.addEventListener("mouseleave", onReset)
    })

    return () => {
      window.removeEventListener("mousemove", moveCursor)
    }
  }, [])

  useGSAP((_, contextSafe) => {
    if (!contextSafe) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const sections = ["#hero", "#story", "#about", "#team", "#exhibit", "#community"]
      const colors = ["transparent", "#0a0a0a", "#000000", "#0f0f12", "#000000", "#000000"]

      sections.forEach((section, i) => {
        const el = document.querySelector(section)
        if (el) {
          ScrollTrigger.create({
            trigger: section,
            start: "top 60%",
            end: "bottom 40%",
            onEnter: () => gsap.to(".global-bg", { backgroundColor: colors[i], duration: 1.5, ease: "power2.inOut", overwrite: "auto" }),
            onEnterBack: () => gsap.to(".global-bg", { backgroundColor: colors[i], duration: 1.5, ease: "power2.inOut", overwrite: "auto" }),
          })
        }
      })

      const heroTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "+=100%",
          pin: true,
          scrub: true,
        }
      })

      heroTimeline
        .to(".hero-overlay", { opacity: 0.9, ease: "none" }, 0)
        .to(".hero-video", { filter: "grayscale(30%) blur(10px)", scale: 1.15, opacity: 0.2, ease: "none" }, 0)
        .to(".hero-content", { y: -200, opacity: 0, scale: 0.9, filter: "blur(15px)", ease: "none" }, 0)

      // 4. Story Section Paralax Text
      gsap.to(".story-section", {
        backgroundPosition: "50% 100%",
        ease: "none",
        scrollTrigger: {
          trigger: ".story-section",
          start: "top bottom",
          end: "bottom top",
          scrub: 1
        }
      })

      const textLines = gsap.utils.toArray(".story-text-line") as HTMLElement[]
      textLines.forEach((line, index) => {
        gsap.fromTo(line,
          {
            opacity: 0,
            scale: 0.7,
            rotationX: -15,
            rotationY: index % 2 === 0 ? 10 : -10,
            y: 100,
            filter: "blur(20px)",
            transformPerspective: 1000,
          },
          {
            opacity: 1,
            scale: 1,
            rotationX: 0,
            rotationY: 0,
            y: 0,
            filter: "blur(0px)",
            duration: 2,
            ease: "power4.out",
            scrollTrigger: {
              trigger: line,
              start: "top 85%",
              end: "top 40%",
              scrub: 1.5,
              toggleActions: "play none none reverse",
            }
          }
        )

        gsap.fromTo(line,
          { color: "rgba(255,255,255,0.3)" },
          {
            color: "rgba(255,255,255,1)",
            duration: 1.5,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: line,
              start: "top 75%",
              end: "top 45%",
              scrub: 1,
            }
          }
        )
      })

      const titleLines = gsap.utils.toArray(".exhibit-title-line") as HTMLElement[]
      titleLines.forEach((line, i) => {
        gsap.fromTo(line,
          {
            y: 150,
            opacity: 0,
            rotationX: 90,
            rotationY: i % 2 === 0 ? 45 : -45,
            scale: 0.5,
            skewX: 20,
            filter: "blur(30px)"
          },
          {
            y: 0,
            opacity: 1,
            rotationX: 0,
            rotationY: 0,
            scale: 1,
            skewX: 0,
            filter: "blur(0px)",
            duration: 2,
            ease: "elastic.out(1, 0.75)",
            scrollTrigger: {
              trigger: line,
              start: "top 85%",
              toggleActions: "play none none reverse"
            }
          }
        )
      })
    });

    mm.add("(max-width: 767px)", () => {
      if (document.querySelector(".hero-content")) {
        gsap.from(".hero-content > *", {
          y: 30,
          opacity: 0,
          scale: 0.95,
          duration: 1,
          stagger: 0.1,
          delay: 0.2,
          ease: "power2.out"
        })
      }

      const textLines = gsap.utils.toArray(".story-text-line") as HTMLElement[]
      textLines.forEach((line) => {
        gsap.fromTo(line,
          { opacity: 0, y: 50 },
          {
            opacity: 1, y: 0,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: line,
              start: "top 85%",
              toggleActions: "play none none reverse",
            }
          }
        )
      })



      // 9. Exhibit Section (Mobile - Simple Fade)
      gsap.utils.toArray(".exhibit-title-line").forEach((line: any) => {
        gsap.fromTo(line, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, scrollTrigger: { trigger: line, start: "top 90%" } })
      })

    });

    // SHARED ANIMATIONS (Lightweight)

    // 2. Hero Intro Animation (Desktop)
    if (window.innerWidth >= 768 && document.querySelector(".hero-content")) {
      gsap.from(".hero-content > *", {
        y: 50,
        opacity: 0,
        scale: 0.9,
        filter: "blur(20px)",
        duration: 1.5,
        stagger: 0.2,
        delay: 0.5,
        ease: "power4.out"
      })
    }

    // 5. Horizontal Section (Shared - Desktop & Mobile)
    const horizontalWrapper = document.querySelector(".horizontal-wrapper")
    if (horizontalWrapper) {
      const hTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".horizontal-section",
          pin: true,
          scrub: 1,
          end: () => "+=" + (horizontalWrapper as HTMLElement).scrollWidth,
        }
      })

      hTimeline.to(horizontalWrapper, {
        x: () => -((horizontalWrapper as HTMLElement).scrollWidth - window.innerWidth),
        ease: "none",
        duration: 1
      }, 0)

      hTimeline.to(".horizontal-intro", {
        opacity: 0,
        x: -150,
        scale: 0.8,
        filter: "blur(40px)",
        ease: "power4.in",
        duration: 0.1
      }, 0)

      hTimeline.from(".horizontal-card", {
        rotateY: 45,
        rotationZ: 5,
        x: 200,
        opacity: 0,
        scale: 0.8,
        stagger: 0.05,
        ease: "power2.out",
        duration: 0.5
      }, 0.05)
    }

    // 6. Team Section Animations
    gsap.fromTo(".team-header-badge",
      { opacity: 0, y: -20 },
      {
        opacity: 1, y: 0, duration: 0.8, ease: "back.out(1.5)",
        scrollTrigger: { trigger: "#team", start: "top 85%", end: "top 50%", scrub: 1 }
      }
    )

    gsap.fromTo(".team-header-title",
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0, duration: 1, ease: "power2.out",
        scrollTrigger: { trigger: "#team", start: "top 80%", end: "top 45%", scrub: 1 }
      }
    )

    if (document.querySelector(".team-header-description")) {
      gsap.fromTo(".team-header-description",
        { opacity: 0, y: 20 },
        {
          opacity: 1, y: 0, duration: 0.8, ease: "power2.out",
          scrollTrigger: { trigger: "#team", start: "top 75%", end: "top 40%", scrub: 1 }
        }
      )
    }

    const teamCards = gsap.utils.toArray(".team-card") as HTMLElement[]
    const cardListeners: Array<{ card: HTMLElement, onEnter: () => void, onLeave: () => void }> = []

    if (teamCards.length > 0) {
      gsap.fromTo(teamCards,
        { opacity: 0, y: 50, scale: 0.95 },
        // Removed heavy filters for team cards on all devices for smoother list
        {
          opacity: 1, y: 0, scale: 1, duration: 1, ease: "back.out(1)", stagger: 0.1,
          scrollTrigger: { trigger: "#team", start: "top 75%", toggleActions: "play none none reverse" }
        }
      )

      teamCards.forEach((el) => {
        const card = el as HTMLElement;
        const onEnter = contextSafe(() => { })
        const onLeave = contextSafe(() => { })
        card.addEventListener("mouseenter", onEnter)
        card.addEventListener("mouseleave", onLeave)
        cardListeners.push({ card, onEnter, onLeave })
      })
    }



    // 9. Exhibit Cards Shared (Simple fade/move)
    const exhibitCards = gsap.utils.toArray(".exhibit-card") as HTMLElement[]
    if (exhibitCards.length > 0) {
      // Background Orb movement - KEEP but optimize
      const orbs = gsap.utils.toArray(".mesh-orb") as HTMLElement[]
      orbs.forEach((orb, i) => {
        gsap.to(orb, {
          x: () => (i % 2 === 0 ? "20vw" : "-20vw"), // Reduced distance
          y: () => (i < 2 ? "25vh" : "-25vh"),
          rotation: i % 2 === 0 ? 180 : -180, // Reduced rotation speed
          duration: 3,
          ease: "none", // Simpler ease for scrub
          scrollTrigger: {
            trigger: "#exhibit",
            start: "top bottom",
            end: "bottom top",
            scrub: 1, // Faster scrub response
          }
        })
      })

      // Cards: Sync with Horizontal Sections Style
      gsap.fromTo(exhibitCards,
        {
          x: 50,
          y: 50,
          opacity: 0,
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: "#exhibit",
            start: "top 75%",
            toggleActions: "play none none reverse"
          }
        }
      )
    }

    // 10. Story Section Badge
    gsap.fromTo(".story-badge",
      { opacity: 0, x: -20 },
      { opacity: 1, x: 0, duration: 0.8, scrollTrigger: { trigger: ".story-badge", start: "top 90%" } }
    )

    // 11. Scroll Progress & Refresh
    gsap.to(".scroll-line-progress", {
      width: "100%", ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0 }
    })

    const handleLoad = () => setTimeout(() => ScrollTrigger.refresh(), 200)
    window.addEventListener("load", handleLoad)

    return () => {
      window.removeEventListener("load", handleLoad)

      cardListeners.forEach(({ card, onEnter, onLeave }) => {
        card.removeEventListener("mouseenter", onEnter)
        card.removeEventListener("mouseleave", onLeave)
      })
      mm.revert();
    }
  }, { scope: container })

  return (
    <div ref={container} className="bg-background min-h-screen text-foreground overflow-hidden selection:bg-primary selection:text-white relative">

      {/* GLOBAL BACKGROUND LAYER */}
      <div className="global-bg fixed inset-0 -z-50 bg-background transition-colors duration-1000" />

      {/* GLOBAL SCROLL PROGRESS LINE */}
      <div className="fixed top-0 left-0 w-full h-1 z-[100] pointer-events-none" >
        <div className="scroll-line-progress h-full bg-primary w-0 shadow-[0_0_15px_rgba(var(--primary),0.8)]" />
      </div >

      <Navbar />

      {/* CUSTOM CURSOR */}
      <div className="hidden lg:block">
        <div className="cursor-ring fixed top-0 left-0 size-10 border border-white/20 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference" />
        <div className="cursor-dot fixed top-0 left-0 size-1.5 bg-primary rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2" />
      </div>

      {/* JOURNEY MODAL - Rendered via Portal to avoid GSAP Pinning conflicts */}
      {isModalOpen && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in zoom-in duration-300">
          <div
            ref={modalContainerRef}
            className={`relative bg-zinc-900 overflow-hidden shadow-2xl border border-white/10 transition-all duration-500 ${isFullscreen ? 'w-full h-full rounded-none border-none' : 'w-[95vw] md:w-full max-w-6xl aspect-video rounded-2xl md:rounded-3xl'}`}
          >

            {/* Modal Header/Controls */}
            <div className={`absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-black/80 to-transparent z-20 flex items-center justify-between px-6 transition-opacity duration-300 ${isFullscreen ? 'opacity-0 hover:opacity-100' : 'opacity-100'}`}>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-4 text-xs font-bold tracking-widest text-white/50 uppercase">Project: PICTOGAMEDOH</span>
              </div>

              <div className="flex items-center gap-4">
                <button
                  onClick={toggleFullscreen}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white/70 hover:text-white"
                  title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                >
                  {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                </button>
                <button
                  onClick={() => {
                    if (document.fullscreenElement) document.exitFullscreen();
                    setIsModalOpen(false);
                  }}
                  className="p-2 hover:bg-red-500/20 rounded-full transition-colors text-white/70 hover:text-red-500"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Iframe Content */}
            <div className={`w-full h-full ${isFullscreen ? 'pt-0' : 'pt-4'}`}>
              <iframe
                ref={modalIframeRef}
                src="https://arbiavicena1707.github.io/PICTOGAMEDOHANDROID/"
                className="w-full h-full border-0"
                allow="fullscreen"
              />
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* HERO SECTION */}
      <section id="hero" className="hero-section relative h-screen w-full overflow-hidden flex items-center justify-center" aria-label="Hero section">
        <div className="absolute inset-0 z-0">
          <LazyVideo
            src="/assets/teaser.webm"
            className="hero-video absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-full object-cover opacity-80 mix-blend-overlay filter grayscale blur-[2px] will-change-transform"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          />
          <div className="hero-overlay absolute inset-0 bg-background/80 z-10" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-transparent to-background z-20" />
        </div>

        <div className="hero-content relative z-30 text-center px-6 max-w-7xl mx-auto text-foreground pt-20">
          <div className="mb-8 flex items-center justify-center gap-3">
            <div className="h-px w-8 bg-primary/40" />
            <span className="tracking-[0.6em] text-[10px] md:text-sm font-bold uppercase text-primary/80">Art & Masterpiece Exhibit</span>
            <div className="h-px w-8 bg-primary/40" />
          </div>
          <h1 className="text-[clamp(2.5rem,9vw,14vh)] leading-[0.85] font-serif font-black tracking-tighter mb-10 max-w-5xl mx-auto drop-shadow-2xl">
            In every line of art, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary italic pr-4">a story is created</span>
          </h1>
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 relative z-50">
            <div className="group relative">
              <div className="absolute -inset-2 bg-gradient-to-r from-primary via-accent to-secondary rounded-full blur-xl opacity-20 group-hover:opacity-60 transition duration-700"></div>
              <Button
                onClick={() => setIsModalOpen(true)}
                size="lg"

                data-magnetic
                className="relative h-20 px-16 text-xl font-serif font-black bg-white text-black hover:scale-105 transition-all duration-500 rounded-full border-none shadow-[0_0_30px_rgba(255,255,255,0.2)] cursor-pointer overflow-hidden z-[60]"
                aria-label="Open project journey modal"
              >
                <span className="relative z-10 flex items-center gap-3">
                  PLAY GAMES
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
              </Button>
            </div>
          </div>
        </div>
        <div className="blend-bottom" />
      </section >

      {/* STORY / NARRATIVE SECTION */}
      <section id="story" className="story-section section-lazy min-h-screen flex items-center justify-center py-32 px-4 relative z-10 bg-transparent" aria-label="Story section">
        <div className="blend-top" />
        {/* Animated background noise/texture */}
        < div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/canvas.png')] opacity-10 pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-12 md:space-y-20 px-4 relative z-30">
          <div className="story-badge inline-block border-b-2 border-primary pb-2 mb-8 md:mb-12">
            <h3 className="text-[10px] md:text-sm font-bold uppercase tracking-[0.5em] text-accent">The Story</h3>
          </div>

          {["The thousand-year peace ends in a blood-soaked shadow.", "When the light of Bankai fades, only despair remains.", "Retribution awakens after nine hundred years of silence."].map((text, i) => (
            <h2 key={i} className="story-text-line text-[clamp(1.5rem,5vw,5rem)] font-serif font-bold leading-[1.2] md:leading-tight text-foreground/90">
              {text}
            </h2>
          ))}
        </div>
        <div className="blend-bottom" />
      </section >

      {/* HORIZONTAL SCHOOLS SECTION */}
      <section id="about" className="horizontal-section section-lazy h-screen bg-transparent relative overflow-hidden flex items-center py-0" aria-label="About section">
        <div className="blend-top" />
        <div className="horizontal-wrapper flex gap-12 md:gap-24 px-12 md:px-48 items-center h-full">

          {/* INTRO BLOCK */}
          <div className="horizontal-intro w-[85vw] md:w-[60vw] shrink-0 flex flex-col justify-center relative md:pl-32">
            <div className="absolute -left-12 md:-24 top-1/2 -translate-y-1/2 w-1 md:w-2 h-48 bg-gradient-to-b from-primary via-accent to-secondary opacity-20 blur-sm rounded-full" />

            <h3 className="text-8xl md:text-[12rem] font-serif font-black text-white/[0.03] absolute -top-20 md:-32 left-0 select-none pointer-events-none">ABOUT</h3>

            <div className="space-y-6 relative z-10">
              <h2 className="text-5xl md:text-8xl font-serif font-black mb-4 md:mb-8 relative z-10 leading-[0.9] tracking-tighter">
                About <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent italic">The Game</span>
              </h2>
              <p className="text-lg md:text-2xl text-muted-foreground max-w-lg font-serif leading-relaxed opacity-80">

              </p>
            </div>
          </div>

          {[
            {
              name: "The Blood Warfare",
              desc: "The sudden invasion begins as shadows swallow the light of the Soul Society.",
              img: "/assets/optimized/bloodwarfare.png"
            },
            {
              name: "The Separation",
              desc: "Old bonds shatter while new powers awaken from the truth of the past.",
              img: "/assets/optimized/separation.png"
            },
            {
              name: "The Conflict",
              desc: "The final strike for the throne commences in the realm of the Gods.",
              img: "/assets/optimized/ichigo.png"
            }
          ].map((char, i) => (
            <div
              key={i}

              className="horizontal-card tilt-card w-[80vw] md:w-[50vw] h-[60vh] md:h-[75vh] shrink-0 relative group overflow-hidden rounded-[2rem] md:rounded-[4rem] glass-card premium-shadow grain will-change-transform"
            >
              <LazyImage
                src={char.img}
                webpSrc={char.img.replace(/\.(png|jpg|jpeg)$/i, '.webp')}
                alt={char.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110 opacity-60 group-hover:opacity-100 will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-40 transition-opacity duration-1000" />

              <div className="absolute bottom-12 left-12 right-12 z-20 transform transition-transform duration-700 group-hover:-translate-y-4">
                <h3 className="text-4xl md:text-7xl font-serif font-black mb-4 text-white leading-none tracking-tighter drop-shadow-2xl">
                  {char.name}
                </h3>
                <p className="text-sm md:text-xl text-zinc-400 max-w-lg font-serif leading-relaxed opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100">
                  {char.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section >

      {/* TEAM PROFILE SECTION */}
      <section id="team" className="min-h-screen section-lazy py-24 px-4 relative overflow-hidden bg-transparent" aria-label="Team section">
        <div className="blend-top" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/canvas.png')] opacity-5" />
        <div className="team-blob-1 absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-[120px]" />
        <div className="team-blob-2 absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-[150px]" />

        <div className="absolute top-40 left-1/4 w-2 h-2 bg-primary/40 rounded-full animate-pulse" />
        <div className="absolute top-60 right-1/3 w-3 h-3 bg-accent/30 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-40 left-1/3 w-2 h-2 bg-secondary/40 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="text-center mb-16 md:mb-24 px-4 relative z-20">
          <div className="team-header-badge inline-block border-b-2 border-primary/50 pb-2 mb-4 md:mb-6">
            <h3 className="text-[10px] md:text-xs font-black uppercase tracking-[0.8em] text-accent/80">Creative Spirits</h3>
          </div>
          <h2 className="team-header-title text-5xl md:text-8xl font-serif font-black mb-4 md:mb-6 leading-[0.9] tracking-tighter">
            Our <span className="text-transparent bg-clip-text bg-gradient-to-b from-primary to-accent italic pr-2">Masterminds</span>
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-transparent via-primary to-transparent mx-auto mt-8 opacity-40" />
        </div>

        {/* Team Cards Drag Scroll Container */}

        < div
          ref={teamContainerRef}
          className="team-container flex gap-8 overflow-x-auto overflow-y-visible py-12 px-4 cursor-grab select-none snap-x snap-mandatory"
          style={{
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {
            [
              {
                name: "Ahmad Nabil Al-Ghifari",
                role: "Game Developer",
                image: "/assets/optimized/ichigo.png",
                color: "from-orange-500 to-red-600"
              },
              {
                name: "Arjuna Angrarezia Kesmanto Putra",
                role: "Social Content Creator",
                image: "/assets/optimized/separation.png",
                color: "from-blue-400 to-purple-600"
              },
              {
                name: "Avicena Rizfan Bumi Inputra",
                role: "Game Developer",
                image: "/assets/optimized/bloodwarfare.png",
                color: "from-cyan-400 to-blue-600"
              },
              {
                name: "Daffa Faiq Widayat",
                role: "Web Developer",
                image: "/assets/optimized/ichigo.png",
                color: "from-pink-400 to-orange-500"
              },
              {
                name: "Galang Catur Arman",
                role: "Assets Creator",
                image: "/assets/optimized/separation.png",
                color: "from-amber-600 to-red-700"
              },
              {
                name: "Justicia Trabsila Az-Zahra",
                role: "Social Content Creator",
                image: "/assets/optimized/bloodwarfare.png",
                color: "from-red-500 to-pink-600"
              }
            ].map((member, index) => (
              <Card
                key={index}
                className="team-card h-[50vh] md:h-[70vh] w-[80vw] md:w-[420px] shrink-0 snap-center group animated-border glass-card overflow-hidden transform-gpu transition-all duration-700 shadow-2xl rounded-3xl md:rounded-[3rem] grain"
              >
                <div className="absolute inset-0 z-0 h-full w-full">
                  <LazyImage
                    src={member.image}
                    webpSrc={member.image.replace(/\.(png|jpg|jpeg)$/i, '.webp')}
                    alt={`${member.name} - ${member.role}`}
                    className="w-full h-full object-cover opacity-40 transition-opacity duration-700 group-hover:opacity-100 will-change-opacity"
                  />
                  {/* Dynamic Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent opacity-90 transition-opacity duration-700" />
                  {/* <div className={`card-glow absolute inset-0 bg-gradient-to-tr ${member.color} opacity-0 group-hover:opacity-10 transition-opacity duration-700 mix-blend-screen overflow-hidden`} /> */}
                </div>

                <div className="absolute bottom-0 left-0 w-full z-10 p-10 flex flex-col min-h-[180px] md:min-h-[240px] justify-end transform transition-transform duration-700 group-hover:-translate-y-4">
                  <div className={`w-16 h-0.5 mb-8 bg-primary origin-left scale-x-50 group-hover:scale-x-100 transition-transform duration-700`} />
                  <CardDescription className="text-accent/80 font-black uppercase tracking-[0.4em] text-[8px] md:text-[10px] mb-3">
                    {member.role}
                  </CardDescription>
                  <CardTitle className="text-3xl md:text-5xl font-serif font-black tracking-tighter text-white mb-2 leading-[0.95] drop-shadow-lg">
                    {member.name}
                  </CardTitle>
                </div>

                {/* Decorative Frame Corner */}
                <div className="absolute top-8 right-8 w-16 h-16 border-t border-r border-white/5 opacity-0 group-hover:opacity-100 transition-all duration-1000 group-hover:translate-x-2 group-hover:-translate-y-2" />
                <div className="absolute bottom-8 left-8 w-16 h-16 border-b border-l border-white/5 opacity-0 group-hover:opacity-100 transition-all duration-1000 group-hover:-translate-x-2 group-hover:translate-y-2" />
              </Card>
            ))
          }
        </div >
        <div className="blend-bottom" />
      </section >

      {/* MESH GRADIENT EXHIBIT SECTION */}
      <section id="exhibit" className="min-h-[80vh] flex items-center justify-center relative overflow-hidden py-32 px-6 bg-black" aria-label="Exhibit section">
        <div className="mesh-gradient-container opacity-40">
          <div className="mesh-orb orb-1" />
          <div className="mesh-orb orb-2" />
          <div className="mesh-orb orb-3" />
          <div className="mesh-orb orb-4" />
        </div>
        <div className="absolute inset-0 z-0 bg-transparent" />
        <div className="blend-top-black" />

        <div className="relative z-10 w-full max-w-7xl mx-auto text-center px-4">

          <h2 className="exhibit-title text-[clamp(2.5rem,10vw,8.5rem)] font-serif font-black uppercase tracking-tighter leading-[0.85] mb-12">
            <span className="exhibit-title-line block">More</span>
            <span className="exhibit-title-line text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-secondary italic pr-2">Games</span>
            <p className="text-[20px] mt-10 font-black capitalize tracking-[0.4em] text-primary/80">Lihat game kami yang lainnya</p>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 w-full">
            {[
              { title: "Soul Resonance", img: "/assets/hero.png" },
              { title: "Shadow Waltz", img: "/assets/gameplay.png" },
              { title: "Aura Unbound", img: "/assets/dashboard.png" }
            ].map((item, i) => (
              <div
                key={i}

                className={`exhibit-card tilt-card gradient-border-card w-full h-64 md:h-80 rounded-[2rem] text-left group relative overflow-hidden transition-all duration-700 will-change-transform icon-glow`}
              >
                {/* Background Image with Layering */}
                <div className="absolute inset-0 z-0">
                  <div className="card-spotlight absolute pointer-events-none -translate-x-1/2 -translate-y-1/2 size-96 bg-primary/40 rounded-full blur-[100px] opacity-0 mix-blend-screen z-10" />
                  <LazyImage
                    src={item.img}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover transition-all duration-1000 grayscale opacity-40 group-hover:grayscale-0 group-hover:scale-110 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90 group-hover:opacity-40 transition-opacity duration-700" />
                </div>

                {/* Interactive Content Overlay */}
                <div className="absolute inset-0 p-8 flex flex-col justify-end z-10">
                  <div className="flex justify-between items-start mb-auto">
                  </div>

                  {/* Central Play Button Reveal */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <button className="size-16 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center text-white scale-0 group-hover:scale-100 rotate-180 group-hover:rotate-0 transition-all duration-700 ease-out hover:bg-primary hover:text-black hover:border-transparent group-active:scale-90">
                      <Play fill="currentColor" size={20} className="ml-1" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="overflow-hidden">
                      <h3 className="text-2xl font-serif font-bold text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-700 delay-100">{item.title}</h3>
                    </div>
                  </div>
                </div>

                {/* Premium Accent Line */}
                <div className="absolute bottom-0 left-0 h-1 w-0 bg-primary group-hover:w-full transition-all duration-1000 ease-in-out" />
              </div>
            ))}
          </div>
        </div>
        <div className="blend-bottom-black" />
      </section>

      <Footer />

      {/* SCROLL TO TOP BUTTON */}
      <button
        onClick={() => {
          lenisRef.current?.scrollTo(0, {
            duration: 2,
            easing: (t) => 1 === t ? 1 : 1 - Math.pow(2, -10 * t)
          })
        }}
        className={`fixed bottom-8 right-8 z-[70] size-14 rounded-full bg-primary flex items-center justify-center text-black shadow-2xl transition-all duration-500 hover:bg-white group cursor-pointer ${showScrollTop ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}
        aria-label="Scroll to top"
      >
        <ArrowUp className="size-6" />
      </button >
    </div >
  )
}