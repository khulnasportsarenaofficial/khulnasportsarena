import React from "react";
import { MapPin, ExternalLink } from "lucide-react";

export const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/place/Khulna+sports+Arena+Turf/@22.7986242,89.5275663,17z/data=!3m1!4b1!4m6!3m5!1s0x39ff850044fd40b1:0xd0a8f1228efb8551!8m2!3d22.7986242!4d89.5275663!16s%2Fg%2F11zz__jxp0";

const GOOGLE_MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=22.7986242,89.5275663+(Khulna+Sports+Arena+Turf)&hl=en&z=17&output=embed";

const Map = () => {
  return (
    <section className="map">
      <div className="ksa-container">
        <div className="map__header">
          <h2 className="map__heading">Find Us on Google Maps</h2>
          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="map__branch-badge"
          >
            <MapPin size={16} />
            <span>Khulna Sports Arena — Khulna Zero Point</span>
            <ExternalLink size={14} />
          </a>
        </div>

        <div className="map__frame-card">
          <iframe
            title="Khulna Sports Arena Turf Location Map"
            src={GOOGLE_MAPS_EMBED_URL}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="map__map"
          />
        </div>
      </div>
    </section>
  );
};

export default Map;
