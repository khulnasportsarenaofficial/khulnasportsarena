"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu as MenuIcon, X, User, MapPin } from "lucide-react";
import mainLogo from "@/public/images/main-logo.png";
import { GOOGLE_MAPS_URL } from "@/components/Map";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Book Now", href: "/booking" },
  { label: "Availability", href: "/availability" },
  { label: "Facilities", href: "/facilities" },
  { label: "Gallery", href: "/gallery" },
  { label: "About Us", href: "/aboutus" },
  { label: "Contact", href: "/contactus" },
];

const Header = () => {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="header">
      <div className="ksa-container">
        <div className="header__content">
          <div className="header__logo-wrap">
            <Link href="/" onClick={closeMenu} className="header__logo-link">
              <Image
                src={mainLogo}
                alt="Khulna Sports Arena Logo"
                width={140}
                height={140}
                priority
                className="header__logo"
              />
            </Link>
          </div>

          <nav className="header__nav-wrap header__nav-wrap--desktop" aria-label="Main Navigation">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`header__nav-item ${isActive ? "header__nav-item--active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}

            {session?.user ? (
              <Link
                href="/dashboard"
                className={`header__user-pill ${pathname === "/dashboard" ? "header__user-pill--active" : ""}`}
              >
                <User size={15} />
                <span>{session.user.name}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/signin"
                  className={`header__nav-item ${pathname === "/signin" ? "header__nav-item--active" : ""}`}
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className={`header__nav-item header__nav-item--accent ${pathname === "/signup" ? "header__nav-item--active" : ""}`}
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>

          <div className="header__mobile-actions">
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="header__mobile-map-btn"
              aria-label="Open Khulna Sports Arena on Google Maps"
              title="Open location on Google Maps"
            >
              <MapPin size={22} />
            </a>

            <button
              type="button"
              className="header__mobile-toggle"
              onClick={toggleMenu}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X size={26} /> : <MenuIcon size={26} />}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="header__mobile-drawer">
          <nav className="header__mobile-nav" aria-label="Mobile Navigation">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className={`header__mobile-link ${isActive ? "header__mobile-link--active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="header__mobile-divider" />

            {session?.user ? (
              <Link href="/dashboard" onClick={closeMenu} className="header__mobile-user-btn">
                <User size={16} />
                <span>{session.user.name} (Dashboard)</span>
              </Link>
            ) : (
              <div className="header__mobile-auth">
                <Link href="/signin" onClick={closeMenu} className="header__mobile-link">
                  Login
                </Link>
                <Link href="/signup" onClick={closeMenu} className="header__mobile-signup-btn">
                  Sign Up
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
