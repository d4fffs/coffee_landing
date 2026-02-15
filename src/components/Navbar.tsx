import { useState, useEffect } from "react"
import { Menu, X } from "lucide-react"

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false)
    const [isVisible, setIsVisible] = useState(true)
    const [lastScrollY, setLastScrollY] = useState(0)

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY

            if (currentScrollY < 10) {
                // Always show navbar at the top
                setIsVisible(true)
            } else if (currentScrollY > lastScrollY) {
                // Scrolling down - hide navbar
                setIsVisible(false)
                setIsOpen(false) // Close mobile menu when hiding
            } else {
                // Scrolling up - show navbar
                setIsVisible(true)
            }

            setLastScrollY(currentScrollY)
        }

        window.addEventListener('scroll', handleScroll, { passive: true })

        return () => {
            window.removeEventListener('scroll', handleScroll)
        }
    }, [lastScrollY])

    const navLinks = [
        { href: "#story", label: "Story" },
        { href: "#about", label: "About" },
        { href: "#team", label: "Team" },
        { href: "#exhibit", label: "More" },
    ]

    return (
        <header className={`fixed top-0 z-[60] w-full border-b border-white/5 bg-background/80 backdrop-blur-xl transition-all duration-500 ${isVisible ? 'translate-y-0' : '-translate-y-full'}`}>
            <div className="container mx-auto flex h-16 md:h-20 items-center justify-between px-4 md:px-6">
                <div className="flex-1 md:flex-none flex justify-start">
                    <a href="#hero" className="flex items-center gap-3 cursor-pointer group">
                        <picture>
                            <source srcSet="/assets/logogame.png" type="image/png" />
                            <img
                                src="/assets/logogame.png"
                                alt="Logo"
                                className="h-10 md:h-24 w-auto object-contain group-hover:scale-105 transition-transform duration-500"
                            />
                        </picture>
                    </a>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex gap-10 text-[10px] font-black tracking-widest uppercase text-muted-foreground/80">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}

                            className="hover:text-primary transition-colors relative group px-2 py-1"
                        >
                            {link.label}
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-primary transition-all group-hover:w-full"></span>
                        </a>
                    ))}
                </nav>

                {/* Mobile Menu Toggle */}
                <div className="flex md:hidden items-center justify-end flex-1">
                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="p-2 text-white/70 hover:text-white transition-colors"
                    >
                        {isOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Navigation Mesh Overlay */}
            <div className={`absolute top-16 left-0 w-full bg-background/95 backdrop-blur-2xl border-b border-white/5 md:hidden transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
                <nav className="flex flex-col p-6 gap-6 text-[10px] font-black tracking-[0.3em] uppercase text-center">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            onClick={() => setIsOpen(false)}
                            className="text-muted-foreground hover:text-primary transition-colors py-2"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>
            </div>
        </header>
    )
}
