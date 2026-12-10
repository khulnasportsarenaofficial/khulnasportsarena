import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar } from "lucide-react";

import galleryOne from "@/public/images/1.jpg";
import galleryTwo from "@/public/images/2.jpg";
import galleryThree from "@/public/images/3.jpg";
import galleryFour from "@/public/images/4.jpg";
import galleryFive from "@/public/images/5.jpg";
import gallerySix from "@/public/images/6.jpeg";

const IMAGES = [
  { src: galleryOne, alt: "Khulna Sports Arena Gallery Photo 1" },
  { src: galleryTwo, alt: "Khulna Sports Arena Gallery Photo 2" },
  { src: galleryThree, alt: "Khulna Sports Arena Gallery Photo 3" },
  { src: galleryFour, alt: "Khulna Sports Arena Gallery Photo 4" },
  { src: galleryFive, alt: "Khulna Sports Arena Gallery Photo 5" },
  { src: gallerySix, alt: "Khulna Sports Arena Gallery Photo 6" },
];

const GalleryPage = () => {
  return (
    <section className="gallery-page">
      <div className="ksa-container">
        <div className="gallery-page__content">
          <div className="gallery-page__header">
            <h1 className="gallery-page__heading">Arena Photo Gallery</h1>
            <p className="gallery-page__subtitle">
              Action moments, stadium floodlights, and thrilling matches at
              Khulna Sports Arena.
            </p>
          </div>

          <div className="gallery-page__grid">
            {IMAGES.map((item, index) => (
              <div key={index} className="gallery-page__grid-item">
                <Image
                  src={item.src}
                  alt={item.alt}
                  className="gallery-page__image"
                  width={700}
                  height={480}
                />
              </div>
            ))}
          </div>

          <div className="gallery-page__cta-wrap">
            <Link href="/booking" className="gallery-page__cta">
              <Calendar size={16} />
              <span>Book Your Match</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GalleryPage;
