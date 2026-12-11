import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Menu,
  X,
  ArrowUpRight,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAccount } from "./auth";
import { CONTACT_EMAIL } from "../../lib/contact";
import logo from "../../assets/academia-hub-logo.png.asset.json";
import { mediaUrl } from "../../lib/media";
export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link to="/" className={`brand ${footer ? "footer-brand" : ""}`} aria-label="Academia Hub home">
      <img src={mediaUrl(logo)} width="44" height="52" alt="Academia Hub shield" />
      <span>
        <strong>
          ACADEMIA<span>HUB</span>
        </strong>
        <small>Discover Opportunities. Fund Your Future.</small>
      </span>
    </Link>
  );
}
export function Header() {
  const { session, logout } = useAccount();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link to="/" activeProps={{ className: "active" }} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/scholarships" activeProps={{ className: "active" }}>
            Scholarships
          </Link>
          <Link to="/opportunities" activeProps={{ className: "active" }}>
            Opportunities
          </Link>
          <Link to="/resources" activeProps={{ className: "active" }}>
            Resources
          </Link>
          <Link to="/about" activeProps={{ className: "active" }}>
            About Us
          </Link>
          <Link to="/contact" activeProps={{ className: "active" }}>
            Contact
          </Link>
        </nav>
        <div className="header-actions">
          <>
            {session ? (
              <>
                <Link to="/dashboard">My Dashboard</Link>
                <button className="text-link" onClick={() => logout().catch(() => {})}>
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/sign-in" className="sign-in">
                  Sign In
                </Link>
                <Link to="/register" className="button primary small">
                  Get Started <ArrowUpRight size={15} />
                </Link>
              </>
            )}
          </>
        </div>
        {ready && (
          <button
            className="mobile-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        )}
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {(
            [
              ["/", "Home"],
              ["/scholarships", "Scholarships"],
              ["/opportunities", "Opportunities"],
              ["/resources", "Resources"],
              ["/about", "About Us"],
              ["/contact", "Contact"],
              ["/sign-in", "Sign In"],
              ["/register", "Register"],
            ] as const
          ).map(([path, text]) => (
            <Link key={path} to={path} onClick={() => setOpen(false)}>
              {text}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Brand footer />
          <p>
            Opening doors to education.
            <br />
            Connecting ambition with opportunity.
          </p>
          <a className="footer-email" href={`mailto:${CONTACT_EMAIL}`}>
            <Mail size={14} />
            {CONTACT_EMAIL}
          </a>
          <div className="social-note">
            <Instagram size={18} />
            <Linkedin size={18} />
            <span>Our community is coming soon</span>
          </div>
        </div>
        <div>
          <h3>Explore Opportunities</h3>
          <Link to="/scholarships">Scholarships</Link>
          <Link to="/opportunities" search={{ q: "Fellowship" }}>
            Fellowships
          </Link>
          <Link to="/opportunities" search={{ q: "Research" }}>
            Research Grants
          </Link>
          <Link to="/opportunities" search={{ q: "Bursary" }}>
            Bursaries
          </Link>
        </div>
        <div>
          <h3>Academia Hub</h3>
          <Link to="/about">About Us</Link>
          <Link to="/resources">Resources & Guides</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
        <div className="footer-news">
          <GraduationCap size={26} />
          <h3>Your next chapter starts here.</h3>
          <p>Find the funding that moves you forward.</p>
          <Link to="/scholarships" className="footer-cta">
            Explore opportunities <ArrowRight size={16} />
          </Link>
          <small>Newsletter sign-up will open at launch.</small>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 Academia Hub. All rights reserved.</span>
        <span>
          Designed by{" "}
          <a href="https://brandlab.co.ke" target="_blank" rel="noreferrer">
            BrandLab <ArrowUpRight size={12} />
          </a>
        </span>
      </div>
    </footer>
  );
}
