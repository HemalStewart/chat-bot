import 'package:flutter/material.dart';

class TopicCardItem {
  final int id;
  final String title;
  final Color color;
  final String? assetImage;
  final String description;
  final List<String> samplePrompts;

  const TopicCardItem({
    required this.id,
    required this.title,
    required this.color,
    this.assetImage,
    required this.description,
    required this.samplePrompts,
  });
}

class TopicData {
  static const List<TopicCardItem> topics = [
    TopicCardItem(
      id: 1,
      title: "Quantum",
      color: Color(0xFF6366F1),
      assetImage: "assets/images/quantum_physics_thumbnail_1777262125297.png",
      description: "Photoelectric effect, de Broglie wavelength, photon energy",
      samplePrompts: [
        "Explain Einstein's equation for the photoelectric effect.",
        "How is threshold frequency determined experimentally?",
        "Solve: calculate photon energy for wavelength 400 nm."
      ],
    ),
    TopicCardItem(
      id: 2,
      title: "Electrons",
      color: Color(0xFF3B82F6),
      assetImage: "assets/images/electromagnetism_thumbnail_1777262166907.png",
      description: "Electric fields, Coulomb's law, potential, capacitance",
      samplePrompts: [
        "State Coulomb's Law and define permittivity.",
        "Derive equivalent capacitance for capacitors in series.",
        "How does a Millikan oil drop experiment work?"
      ],
    ),
    TopicCardItem(
      id: 3,
      title: "Nuclear",
      color: Color(0xFFF43F5E),
      assetImage: "assets/images/nuclear_physics_thumbnail_1777262199024.png",
      description: "Radioactive decay, half-life, mass defect, binding energy",
      samplePrompts: [
        "Derive the radioactive decay law N = N₀ e^(-λt).",
        "Explain mass defect and binding energy per nucleon curve.",
        "Calculate the activity of a 2 gram radioactive sample with half life 5 days."
      ],
    ),
    TopicCardItem(
      id: 4,
      title: "Mechanics",
      color: Color(0xFF10B981),
      assetImage: "assets/images/mechanics_thumbnail_1777262216467.png",
      description: "Kinematics, Newton's laws, momentum, work, energy & power",
      samplePrompts: [
        "Derive equations of motion under constant acceleration.",
        "Explain conservation of linear momentum with an inelastic collision example.",
        "Calculate velocity of a projectile launched at 45 degrees."
      ],
    ),
    TopicCardItem(
      id: 5,
      title: "Optics",
      color: Color(0xFFF97316),
      assetImage: "assets/images/waves_optics_thumbnail_1777262241354.png",
      description: "Refraction, lenses, total internal reflection, wave optics",
      samplePrompts: [
        "Explain Snell's law and critical angle formula.",
        "Derive thin lens formula for a convex lens.",
        "How does Young's double slit interference fringe width vary with wavelength?"
      ],
    ),
    TopicCardItem(
      id: 6,
      title: "Thermal",
      color: Color(0xFFA855F7),
      assetImage: "assets/images/thermodynamics_thumbnail_1777262331324.png",
      description: "Heat capacity, kinetic theory of gases, thermodynamics laws",
      samplePrompts: [
        "State the First Law of Thermodynamics and explain isothermal process.",
        "Derive PV = 1/3 Nm(c_rms)^2 from kinetic theory.",
        "Calculate heat needed to convert 50g ice at -10°C to steam at 100°C."
      ],
    ),
    TopicCardItem(
      id: 7,
      title: "Waves",
      color: Color(0xFFEAB308),
      description: "Sound waves, resonance, standing waves, Doppler effect",
      samplePrompts: [
        "Explain standing wave formation in open and closed organ pipes.",
        "Derive Doppler effect formula for a moving sound source.",
        "What are the differences between progressive and stationary waves?"
      ],
    ),
    TopicCardItem(
      id: 8,
      title: "Magnetism",
      color: Color(0xFF06B6D4),
      description: "Magnetic fields, Lorentz force, Faraday's & Lenz's laws",
      samplePrompts: [
        "Explain magnetic force on a moving charge F = q(v x B).",
        "State Faraday's and Lenz's laws of electromagnetic induction.",
        "How does a galvanometer work?"
      ],
    ),
    TopicCardItem(
      id: 9,
      title: "Gravity",
      color: Color(0xFF64748B),
      description: "Gravitational fields, orbital mechanics, escape velocity",
      samplePrompts: [
        "Derive escape velocity formula from Earth's surface.",
        "Calculate orbital speed and period for a geostationary satellite.",
        "Explain variation of acceleration due to gravity with altitude and depth."
      ],
    ),
    TopicCardItem(
      id: 10,
      title: "Circuits",
      color: Color(0xFFD946EF),
      description: "Kirchhoff's laws, potentiometer, internal resistance, AC circuits",
      samplePrompts: [
        "Explain Kirchhoff's current and voltage laws with a bridge circuit.",
        "How does a potentiometer measure the internal resistance of a cell?",
        "Calculate resonant frequency of an LCR series circuit."
      ],
    ),
  ];
}
