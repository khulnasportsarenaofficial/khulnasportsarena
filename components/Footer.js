import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, Facebook } from "lucide-react";
import mainLogo from "@/public/images/main-logo.png";
import { GOOGLE_MAPS_URL } from "@/components/Map";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="ksa-container">
        <div className="footer__content">
          {/* Column 1: Brand Info */}
          <div className="footer__column footer__column--brand">
            <div className="footer__brand-header">
              <Link href="/" className="footer__logo-link">
                <Image
                  src={mainLogo}
                  alt="Khulna Sports Arena Logo"
                  width={120}
                  height={120}
                  className="footer__logo"
                />
              </Link>
              <h3 className="footer__brand-title">KHULNA SPORTS ARENA</h3>
            </div>
            <p className="footer__description-text">
              The Home of Football in Khulna. Bringing state-of-the-art turf
              facilities, instant slot booking, and seamless match experiences
              for players and the community.
            </p>
            <div className="footer__social-wrap">
              <Link
                href="https://www.facebook.com/profile.php?id=61595241367096"
                target="_blank"
                rel="noopener noreferrer"
                className="footer__social-pill"
              >
                <span className="footer__social-icon">
                  <Facebook size={15} />
                </span>
                <span>Khulna Sports Arena</span>
              </Link>
            </div>
          </div>

          {/* Column 2: Our Venue (Single Location: Khulna) */}
          <div className="footer__column">
            <h3 className="footer__column-heading">Our Venue</h3>
            <div className="footer__venue-block">
              <h4 className="footer__venue-name">KHULNA SPORTS ARENA</h4>
              <div className="footer__contact-row">
                <MapPin size={16} className="footer__contact-icon" />
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer__contact-link"
                >
                  Khulna Sports Arena, Khulna Zero Point
                </a>
              </div>
              <div className="footer__contact-row">
                <Phone size={16} className="footer__contact-icon" />
                <Link href="tel:01355328863" className="footer__contact-link">
                  +880 1355-328863
                </Link>
              </div>
              <div className="footer__contact-row">
                <Mail size={16} className="footer__contact-icon" />
                <Link
                  href="mailto:khulnasportsarenaofficial@gmail.com"
                  className="footer__contact-link"
                >
                  khulnasportsarenaofficial@gmail.com
                </Link>
              </div>
            </div>
          </div>

          {/* Column 3: Quick Links */}
          <div className="footer__column">
            <h3 className="footer__column-heading">Quick Links</h3>
            <nav className="footer__nav-list">
              <Link href="/booking" className="footer__nav-link">
                Book Now
              </Link>
              <Link href="/availability" className="footer__nav-link">
                Live Availability
              </Link>
              <Link href="/facilities" className="footer__nav-link">
                Facilities
              </Link>
              <Link href="/gallery" className="footer__nav-link">
                Photo Gallery
              </Link>
              <Link href="/aboutus" className="footer__nav-link">
                About Us
              </Link>
              <Link href="/contactus" className="footer__nav-link">
                Contact Us
              </Link>
            </nav>
          </div>

          {/* Column 4: Policies & Account */}
          <div className="footer__column">
            <h3 className="footer__column-heading">Information</h3>
            <nav className="footer__nav-list">
              <Link href="/dashboard" className="footer__nav-link">
                My Account
              </Link>
              <Link href="/privacy-policy" className="footer__nav-link">
                Privacy Policy
              </Link>
              <Link href="/terms-and-conditions" className="footer__nav-link">
                Terms &amp; Conditions
              </Link>
              <Link href="/refund-and-cancellation" className="footer__nav-link">
                Refund &amp; Cancellation
              </Link>
            </nav>
          </div>
        </div>

        <div className="footer__copyright">
          <p className="footer__copyright-text">
            © 2026 Khulna Sports Arena. All rights reserved. Made by{" "}
            <Link
              href="https://www.linkedin.com/in/minhazul-abedin-siam-08286012a/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer__copyright-link"
            >
              Minhazul Abedin
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
