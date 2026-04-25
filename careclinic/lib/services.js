export const SERVICES = [
  "GRBS",
  "ECG",
  "Suturing",
  "Dressing",
  "Injection",
  "Outside Injection",
  "Nebulization",
  "Random",
  "Consultation",
  "Review Patient",
];

export const SERVICE_PRICES = {
  GRBS: 30,
  ECG: 100,
  Suturing: 150,
  Dressing: 80,
  Injection: 50,
  "Outside Injection": 70,
  Nebulization: 60,
  Random: 40,
  Consultation: 200,
  "Review Patient": 100,
};

export function getServicePrice(service) {
  return SERVICE_PRICES[service] ?? 0;
}

export function calculateServiceTotal(selectedServices = []) {
  return selectedServices.reduce((total, service) => total + getServicePrice(service), 0);
}
