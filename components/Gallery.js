"use client";

import React from "react";
import { Navigation, Pagination, Autoplay, FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { ArrowRight } from "lucide-react";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import Link from "next/link";
import Image from "next/image";
import sliderOne from "@/public/images/1.jpg";
import sliderTwo from "@/public/images/2.jpg";
import sliderThree from "@/public/images/3.jpg";
import sliderFour from "@/public/images/4.jpg";
import sliderFive from "@/public/images/5.jpg";
import sliderSix from "@/public/images/6.jpeg";

const GALLERY_IMAGES = [
  { src: sliderOne, alt: "Khulna Sports Arena Match Highlight 1" },
  { src: sliderTwo, alt: "Khulna Sports Arena Match Highlight 2" },
  { src: sliderThree, alt: "Khulna Sports Arena Match Highlight 3" },
  { src: sliderFour, alt: "Khulna Sports Arena Match Highlight 4" },
  { src: sliderFive, alt: "Khulna Sports Arena Match Highlight 5" },
  { src: sliderSix, alt: "Khulna Sports Arena Match Highlight 6" },
];

const Gallery = () => {
  return (
    <section className="gallery">
      <div className="ksa-container">
        <div className="gallery__header">
          <h2 className="gallery__heading">Arena Gallery</h2>
          <p className="gallery__subtitle">
            Glimpses of unforgettable nights, tournaments, and action on our turf.
          </p>
        </div>

        <div className="gallery__content">
          <Swiper
            modules={[Navigation, Pagination, Autoplay, FreeMode]}
            className="ksaGallerySwiper"
            loop={true}
            freeMode={true}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            breakpoints={{
              320: {
                slidesPerView: 1.4,
                spaceBetween: 14,
              },
              640: {
                slidesPerView: 2.5,
                spaceBetween: 16,
              },
              1024: {
                slidesPerView: 4,
                spaceBetween: 20,
              },
            }}
          >
            {GALLERY_IMAGES.map((img, idx) => (
              <SwiperSlide key={idx}>
                <div className="gallery__slider-image-wrap">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    width={600}
                    height={400}
                    className="gallery__slider-item-image"
                    loading="lazy"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <div className="gallery__button-wrap">
          <Link href="/gallery" className="gallery__cta">
            <span>View Full Gallery</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Gallery;
