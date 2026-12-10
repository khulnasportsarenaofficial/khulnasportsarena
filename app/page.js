import React from "react";
import Hero from "@/components/Hero";
import Turfs from "@/components/Turfs";
import WhyPlay from "@/components/WhyPlay";
import Gallery from "@/components/Gallery";
import Map from "@/components/Map";

const HomePage = () => {
  return (
    <main className="ksa-home">
      <Hero />
      <Turfs />
      <WhyPlay />
      <Gallery />
      <Map />
    </main>
  );
};

export default HomePage;
