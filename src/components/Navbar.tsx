import { useState, useEffect } from "react"
import { Menu, X, Coffee } from "lucide-react"

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false)
    const [isScrolled, setIsScrolled] = useState(false)
    const [isVisible, setIsVisible] = useState(true)
    const [lastScrollY, setLastScrollY] = useState(0)

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY
            setIsScrolled(currentScrollY > 60)

            if (currentScrollY < 10) {
                setIsVisible(true)
            } else if (currentScrollY > lastScrollY + 5) {
                setIsVisible(false)
                setIsOpen(false)
            } else if (currentScrollY < lastScrollY - 5) {
                setIsVisible(true)
            }
            setLastScrollY(currentScrollY)
        }

        window.addEventListener('scroll', handleScroll, { passive: true })
        return () => window.removeEventListener('scroll', handleScroll)
    }, [lastScrollY])

    const navLinks = [
        { href: "#hero", label: "Home" },
        { href: "#menu", label: "Menu" },
        { href: "#about", label: "About" },
        { href: "#gallery", label: "Gallery" },
        { href: "#location", label: "Locations" },
        { href: "#contact", label: "Contact" },
    ]

    return (
        <header className={`fixed top-0 z-[60] w-full transition-all duration-500 ${isVisible ? 'translate-y-0' : '-translate-y-full'} ${isScrolled ? 'bg-background/90 backdrop-blur-xl border-b border-primary/10 shadow-lg' : 'bg-transparent'}`}>
            <div className="max-w-7xl mx-auto flex h-16 md:h-20 items-center justify-between px-6 md:px-10">

                {/* Logo */}
                <a href="#hero" className="flex items-center gap-2.5 cursor-pointer group shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                        <Coffee size={15} className="text-primary" />
                    </div>
                    <span className="font-serif font-black text-base md:text-lg tracking-tight text-foreground group-hover:text-primary transition-colors">
                        Kopi Nusantara
                    </span>
                </a>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex gap-8 text-[11px] font-bold tracking-widest uppercase text-muted-foreground">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            className="hover:text-primary transition-colors relative group py-1"
                        >
                            {link.label}
                            <span className="absolute -bottom-0.5 left-0 w-0 h-[1.5px] bg-primary transition-all duration-300 group-hover:w-full rounded-full" />
                        </a>
                    ))}
                </nav>

                {/* Right Actions */}
                <div className="hidden lg:flex items-center gap-3">
                    <a
                        href="#reservation"
                        className="text-[11px] font-bold tracking-widest uppercase text-muted-foreground hover:text-primary transition-colors px-3 py-2"
                    >
                        Reservation
                    </a>
                    <a
                        href="#menu"
                        className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-[11px] font-black tracking-widest uppercase hover:bg-primary/80 transition-all duration-300 shadow-lg shadow-primary/20"
                    >
                        Order Online
                    </a>
                </div>

                {/* Mobile Toggle */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="lg:hidden p-2 text-foreground/70 hover:text-primary transition-colors"
                    aria-label="Toggle menu"
                >
                    {isOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Mobile Dropdown */}
            <div className={`lg:hidden absolute top-full left-0 w-full bg-background/97 backdrop-blur-2xl border-b border-primary/10 transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'}`}>
                <nav className="flex flex-col px-6 py-6 gap-1">
                    {navLinks.map((link) => (
                        <a
                            key={link.label}
                            href={link.href}
                            onClick={() => setIsOpen(false)}
                            className="text-[12px] font-bold tracking-[0.25em] uppercase text-muted-foreground hover:text-primary transition-colors py-3 border-b border-border/30 last:border-0"
                        >
                            {link.label}
                        </a>
                    ))}
                    <div className="flex flex-col gap-3 mt-4 pt-4">
                        <a href="#reservation" onClick={() => setIsOpen(false)} className="text-center text-[12px] font-bold tracking-widest uppercase text-muted-foreground hover:text-primary py-3 border border-border/40 rounded-full transition-colors">
                            Reservation
                        </a>
                        <a href="#menu" onClick={() => setIsOpen(false)} className="text-center text-[12px] font-black tracking-widest uppercase bg-primary text-primary-foreground rounded-full py-3 hover:bg-primary/80 transition-colors">
                            Order Online
                        </a>
                    </div>
                </nav>
            </div>
        </header>
    )
}
