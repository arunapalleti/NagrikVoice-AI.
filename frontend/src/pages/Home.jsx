import React from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Services from "../components/Services";
import HowItWorks from "../components/HowItWorks";
import Footer from "../components/footer";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">
      <Navbar />

      <main className="home-main">
        <Hero />
        <Services />
        <HowItWorks />
      </main>
    </div>
  );
}

export default Home;