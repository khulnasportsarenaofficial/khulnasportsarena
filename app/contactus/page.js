import React from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Calendar } from "lucide-react";
import Map, { GOOGLE_MAPS_URL } from "@/components/Map";

const Contactus = () => {
  return (
    <main className="contact">
      <section className="contact__hero">
        <div className="ksa-container">
          <h1 className="contact__heading">Contact Us</h1>
          <p className="contact__subtitle">
            Have a question about slots, tournaments, or group bookings? Reach
            out to Khulna Sports Arena anytime.
          </p>

          <div className="contact__cards">
            <div className="contact__card">
              <div className="contact__card-icon">
                <MapPin size={26} />
              </div>
              <h3 className="contact__card-title">Our Location</h3>
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="contact__card-link"
              >
                Khulna Sports Arena, Khulna Zero Point
              </a>
            </div>

            <div className="contact__card">
              <div className="contact__card-icon">
                <Phone size={26} />
              </div>
              <h3 className="contact__card-title">Phone Number</h3>
              <a href="tel:01355328863" className="contact__card-link">
                +880 1355-328863
              </a>
            </div>

            <div className="contact__card">
              <div className="contact__card-icon">
                <Mail size={26} />
              </div>
              <h3 className="contact__card-title">Email Address</h3>
              <a
                href="mailto:khulnasportsarenaofficial@gmail.com"
                className="contact__card-link"
              >
                khulnasportsarenaofficial@gmail.com
              </a>
            </div>
          </div>
        </div>
      </section>

      <Map />

      <div className="contact__cta-wrap">
        <Link href="/booking" className="contact__cta">
          <Calendar size={16} />
          <span>Book Your Slot Now</span>
        </Link>
      </div>
    </main>
  );
};

export default Contactus;
