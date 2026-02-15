import { Instagram, Twitter, Github } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

export default function Footer() {
    const container = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const footerTl = gsap.timeline({
                scrollTrigger: {
                    trigger: container.current,
                    start: "top 85%",
                    toggleActions: "play none none reverse",
                },
            });

            footerTl.fromTo(
                ".footer-item",
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, stagger: 0.1, duration: 1, ease: "power3.out" }
            );
        },
        { scope: container }
    );

    return (
        <footer
            ref={container}
            id="community"
            className="w-full section-lazy bg-black pt-24 pb-12 px-6 relative overflow-hidden text-white font-sans border-t border-white/10"
            aria-label="Footer and community section"
        >
            {/* Subtle Ambient Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-900/50 to-black z-0 pointer-events-none" />

            <div className="relative z-10 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="md:col-span-5 space-y-6 footer-item">
                        <h4 className="text-3xl font-serif font-black italic tracking-tighter text-white">
                            ARTISAN REALMS&reg;
                        </h4>
                        <p className="text-zinc-500 max-w-sm leading-relaxed">
                            Forging digital masterpieces where art meets technology. Redefining
                            the canvas of interactive storytelling for the modern era.
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                            <a
                                href="#"
                                className="p-3 rounded-full bg-white/5 hover:bg-white/10 hover:text-primary transition-all duration-300 group"
                                aria-label="Instagram"
                            >
                                <Instagram
                                    size={18}
                                    className="group-hover:scale-110 transition-transform"
                                />
                            </a>
                            <a
                                href="#"
                                className="p-3 rounded-full bg-white/5 hover:bg-white/10 hover:text-primary transition-all duration-300 group"
                                aria-label="Twitter"
                            >
                                <Twitter
                                    size={18}
                                    className="group-hover:scale-110 transition-transform"
                                />
                            </a>
                            <a
                                href="#"
                                className="p-3 rounded-full bg-white/5 hover:bg-white/10 hover:text-primary transition-all duration-300 group"
                                aria-label="Github"
                            >
                                <Github
                                    size={18}
                                    className="group-hover:scale-110 transition-transform"
                                />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-zinc-600 font-bold tracking-widest uppercase footer-item">
                    <p>&copy; 2026 Artisan Realms. All Rights Reserved.</p>
                    <div className="flex gap-8">
                        <a href="#" className="hover:text-zinc-400 transition-colors">
                            Privacy Policy
                        </a>
                        <a href="#" className="hover:text-zinc-400 transition-colors">
                            Terms of Service
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
