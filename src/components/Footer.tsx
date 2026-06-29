import { Instagram, Twitter, MapPin, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

const quickLinks = [
  { label: "Home",       href: "#hero" },
  { label: "Menu",       href: "#menu" },
  { label: "About Us",   href: "#about" },
  { label: "Gallery",    href: "#gallery" },
  { label: "Reviews",    href: "#reviews" },
  { label: "Reservation",href: "#reservation" },
  { label: "Location",   href: "#location" },
  { label: "Contact",    href: "#contact" },
]

export default function Footer() {
  const container = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.fromTo(".footer-col",
      { y: 40, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 1, ease: "power3.out", stagger: 0.12,
        scrollTrigger: { trigger: container.current, start: "top 88%", toggleActions: "play none none reverse" }
      }
    );
  }, { scope: container });

  return (
    <footer
      ref={container}
      id="community"
      className="w-full pt-20 pb-10 px-6 md:px-16 relative overflow-hidden border-t border-border/30"
      style={{ background: "oklch(0.10 0.025 45)" }}
      aria-label="Footer"
    >
      {/* Top — brand + nav grid */}
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-border/20">

          {/* Brand — col 1–5 */}
          <div className="md:col-span-5 footer-col space-y-6">
            <div>
              <h4 className="font-serif font-black text-3xl tracking-tighter text-foreground mb-1">
                Kopi Nusantara<span className="text-primary">.</span>
              </h4>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mt-3">
                Merayakan kopi lokal Indonesia — dari kebun petani langsung ke cangkirmu.
                Segar dipanggang setiap hari.
              </p>
            </div>

            {/* Socials */}
            <div className="flex items-center gap-3">
              {[
                { Icon: Instagram, href: "#", label: "Instagram" },
                { Icon: Twitter,   href: "#", label: "Twitter"   },
                { Icon: MapPin,    href: "#location", label: "Location" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-all duration-300"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>

            {/* Tagline */}
            <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-muted-foreground/40">
              Specialty Coffee · Est. 2019 · Jakarta
            </p>
          </div>

          {/* Quick links — col 7–9 */}
          <div className="md:col-span-3 md:col-start-7 footer-col">
            <p className="text-[10px] font-black tracking-[0.4em] uppercase text-muted-foreground/50 mb-6">
              Navigasi
            </p>
            <ul className="space-y-3">
              {quickLinks.map(link => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity -mt-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Hours — col 10–12 */}
          <div className="md:col-span-3 footer-col">
            <p className="text-[10px] font-black tracking-[0.4em] uppercase text-muted-foreground/50 mb-6">
              Jam Buka
            </p>
            <div className="space-y-3 text-sm">
              {[
                { d: "Senin – Jumat", t: "07.00 – 22.00" },
                { d: "Sabtu",         t: "08.00 – 23.00" },
                { d: "Minggu",        t: "09.00 – 21.00" },
              ].map(row => (
                <div key={row.d} className="flex flex-col gap-0.5">
                  <span className="text-muted-foreground text-xs">{row.d}</span>
                  <span className="font-bold text-primary font-mono text-sm">{row.t}</span>
                </div>
              ))}
              <p className="text-xs text-muted-foreground/40 pt-3 leading-relaxed">
                Jl. Kopi Sejati No. 17<br />
                Kemang, Jakarta Selatan
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="footer-col pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-muted-foreground/30 font-bold tracking-[0.3em] uppercase">
          <p>&copy; {new Date().getFullYear()} Kopi Nusantara. All Rights Reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-primary transition-colors">Syarat &amp; Ketentuan</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
