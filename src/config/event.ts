export const EVENT_CONFIG = {
  name: "Carrera 10K Trujillo de Nuestra Señora de la Paz",
  shortName: "10K Trujillo",
  organizer: "Alcaldía del Municipio Trujillo",
  location: "Municipio Trujillo, Estado Trujillo, Venezuela",
  dateDisplay: "Domingo 31 de enero de 2027",
  startTimeDisplay: "7:00 a. m.",
  // Fecha oficial de salida en hora de Venezuela (UTC-4) para cuenta regresiva y cálculo de edad.
  eventDateIso: "2027-01-31T07:00:00-04:00",
  eventDateOnly: "2027-01-31",
  maxCapacity: null as number | null,
  minAge: 15,
  seniorMinAge: 51,
  entryFeeUsd: 2,
  timeLimit: "1 hora y 45 minutos",
  coordinator: {
    name: "Lcdo. José Linares",
    whatsappDisplay: "0412-1689294",
    whatsappUrl: "https://wa.me/584121689294",
  },
  // Datos bancarios oficiales para transferencia bancaria (Cuenta Corriente Amiga).
  defaultPaymentInfo: {
    bank: "Bancamiga (Cuenta Corriente)",
    accountHolder:
      "Instituto Autónomo Municipal de Deportes, Alcaldía de Trujillo",
    accountNumber: "0172-0502-19-5028365798",
    phone: "0172-0502-19-5028365798",
    idNumber: "G-200165170",
  },
  legalTexts: {
    healthAndWaiver:
      "Declaro bajo fe de juramento que me encuentro en óptimas condiciones físicas y de salud para participar en la Carrera 10K Trujillo de Nuestra Señora de la Paz, asumiendo cualquier riesgo inherente a la competencia y eximiendo de responsabilidad a la Alcaldía del Municipio Trujillo y al comité organizador.",
    rules:
      "Acepto cumplir íntegramente el reglamento oficial de la Carrera 10K Trujillo, las indicaciones de los jueces federados, Cuerpo de Policía del Estado Trujillo (CPET), Policía Nacional Bolivariana (PNB) y Tránsito Terrestre.",
    dataAndImage:
      "Autorizo el tratamiento de mis datos personales para la gestión de inscripción, cronometraje y premiación, así como el uso de fotografías y videos captados durante el evento con fines informativos y promocionales.",
  },
  routeStops: [
    "Tres Esquinas",
    "Av. General Cruz Carrillo",
    "Av. José Felipe Márquez Cañizales",
    "Av. Laudelino Mejías",
    "Av. La Paz",
    "Av. Cuatricentenaria",
    "Av. 19 de Abril",
    "Calle Candelaria",
    "Plaza de los Mayores",
    "Av. Independencia",
    "Av. Medina Angarita",
    "Parque Dr. José Gregorio Hernández",
  ],
  hydrationPoints: [
    {
      step: 1,
      title: "Punto 1 (~2 km)",
      place: "Av. José Felipe Márquez Cañizales, frente a la Farmacia La Plazuela",
    },
    {
      step: 2,
      title: "Punto 2 (~4 km)",
      place: "Av. La Paz, frente al Parque La Trujillanidad",
    },
    {
      step: 3,
      title: "Punto 3 (~6 km)",
      place: "Av. Cuatricentenaria, entrada de La Vega",
    },
    {
      step: 4,
      title: "Punto 4 (~8 km)",
      place: "Av. Independencia, frente a la Plaza Sucre",
    },
    {
      step: 5,
      title: "Meta (10 km)",
      place: "Parque Dr. José Gregorio Hernández",
    },
  ],
  awards: [
    { category: "Absoluto Masculino", first: "$800", second: "$400", third: "$150" },
    { category: "Absoluto Femenino", first: "$800", second: "$400", third: "$150" },
    { category: "Adultos Mayores (51+)", first: "$300", second: "$100", third: "$50" },
  ],
  schedule: [
    { time: "Sáb. 30 · 5:00 p. m.", activity: "Entrega del kit en el Hotel Country del Municipio Trujillo" },
    { time: "5:30 a. m.", activity: "Apertura de zona de concentración y guardarropa" },
    { time: "6:45 a. m.", activity: "Llamado a la salida, himnos y palabras de apertura" },
    { time: "7:00 a. m.", activity: "Salida 10K" },
    { time: "7:30 a. m.", activity: "Llegada estimada de los primeros corredores" },
    { time: "9:00 a. m.", activity: "Bailoterapia y grupos musicales" },
    { time: "9:30 a. m.", activity: "Premiación, rifas sorpresa y obsequios de patrocinantes" },
    { time: "10:00 a. m.", activity: "Cierre y reapertura de vías" },
  ],
  sponsorshipTiers: [
    {
      tier: "Premium",
      price: "$400",
      accent: "gold" as const,
      benefits: [
        "Arco publicitario en la meta",
        "Logo principal en valla, backing y página de inscripción",
        "Presencia en arco de salida/meta (stand, toldo o iglú)",
        "Menciones constantes en tarima",
        "Stand de 3x3 m en la llegada",
        "Difusión destacada en redes",
        "Entrega de premiación",
        "Afiches",
        "10 cupos de cortesía",
      ],
    },
    {
      tier: "Oro",
      price: "$200",
      accent: "orange" as const,
      benefits: [
        "Logo principal en backing y página de inscripción",
        "Presencia en arco de salida/meta",
        "Menciones constantes en tarima",
        "Stand de 3x3 m",
        "Difusión destacada en redes",
        "Entrega de premiación",
        "Afiches",
        "10 cupos de cortesía",
      ],
    },
    {
      tier: "Plata (Aliado)",
      price: "$100",
      accent: "turquoise" as const,
      benefits: [
        "Logo en afiches",
        "Pendones en puntos de hidratación",
        "Stand en la llegada",
        "Menciones en redes",
        "Opción de entregar obsequios en tarima",
      ],
    },
    {
      tier: "Bronce (Colaborador)",
      price: "Aporte en especie",
      accent: "navy" as const,
      benefits: [
        "Agua, frutas, prendas, obsequios o refrigerios",
        "Logo en material POP",
        "Mención en redes",
      ],
    },
  ],
} as const;
