import React from "react";

import {
  Mic,
  BrainCircuit,
  ClipboardCheck
} from "lucide-react";

import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    icon: Mic,
    title: "Speak Your Issue",
    description:
      "Describe your civic problem naturally in Telugu, Hindi or English."
  },
  {
    number: "02",
    icon: BrainCircuit,
    title: "AI Understands",
    description:
      "Our AI identifies your complaint and organizes the information."
  },
  {
    number: "03",
    icon: ClipboardCheck,
    title: "Track Your Complaint",
    description:
      "Receive a complaint ID and check the progress of your report."
  }
];

function HowItWorks() {
  return (
    <section className="how-section" id="how-it-works">

      <div className="section-heading">
        <span className="section-label">SIMPLE AND ACCESSIBLE</span>

        <h2>
          How <span>It Works</span>
        </h2>

        <p>
          Making civic services easier through the power
          of voice and artificial intelligence.
        </p>
      </div>

      <div className="steps-container">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <div className="step-card" key={index}>

              <span className="step-number">
                {step.number}
              </span>

              <div className="step-icon">
                <Icon size={31} />
              </div>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

            </div>
          );
        })}
      </div>

    </section>
  );
}

export default HowItWorks;