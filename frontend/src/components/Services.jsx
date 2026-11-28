
import React from "react";
import {
  Construction,
  Recycle,
  Droplet,
  Lamp,
  Waves,
  Trees,
  PawPrint,
  BusFront,
  Siren,
  Footprints,
  ArrowUpRight
} from "lucide-react";

import "./Services.css";
import "./Services.css";

const services = [
  {
    icon: Construction,
    title: "Road Issues",
    description: "Report potholes, damaged roads and unsafe streets.",
    color: "blue"
  },
  {
    icon: Recycle,
    title: "Garbage Management",
    description: "Report overflowing bins and missed waste collection.",
    color: "orange"
  },
  {
    icon: Droplet,
    title: "Water Supply",
    description: "Report water shortages, leakage and pipeline issues.",
    color: "cyan"
  },
  {
    icon: Lamp,
    title: "Streetlights",
    description: "Report damaged or non-working public streetlights.",
    color: "purple"
  },
  {
    icon: Waves,
    title: "Drainage Problems",
    description: "Report blocked drains and sewage overflow.",
    color: "blue"
  },
  {
    icon: Trees,
    title: "Parks & Environment",
    description: "Report damaged parks and fallen trees.",
    color: "green"
  },
  {
    icon: PawPrint,
    title: "Animal Control",
    description: "Report stray animals and animal-related concerns.",
    color: "orange"
  },
  {
    icon: BusFront,
    title: "Public Transport",
    description: "Report damaged bus stops and transport facilities.",
    color: "cyan"
  },
  {
    icon: Siren,
    title: "Public Safety",
    description: "Report unsafe public spaces and infrastructure.",
    color: "purple"
  },
  {
    icon: Footprints,
    title: "Footpath Issues",
    description: "Report broken footpaths and unsafe walking paths.",
    color: "green"
  }
];

function Services() {
  return (
    <section className="services-section" id="services">
      <div className="section-heading">
        <span className="section-label">OUR CIVIC SERVICES</span>

        <h2>
          What Would You Like <span>To Report?</span>
        </h2>

        <p>
          Choose a public service category and tell us about
          the issue in your neighbourhood using your voice.
        </p>
      </div>

      <div className="services-grid">
        {services.map((service, index) => {
          const Icon = service.icon;

          return (
            <div className="service-card" key={index}>
              <div className={`service-icon ${service.color}`}>
                <Icon size={29} />
              </div>

              <h3>{service.title}</h3>

              <p>{service.description}</p>

              <a href="/track-complaints">
                Report Issue
                <ArrowUpRight size={17} />
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Services;
