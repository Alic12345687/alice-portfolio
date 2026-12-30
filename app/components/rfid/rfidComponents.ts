import type { MutableRefObject } from "react";

export type RfidCard = "authorized" | "unauthorized";
export type ViewerMode = "portfolio" | "lab";
export type RfidState =
  | "IDLE"
  | "DRAGGING"
  | "SCANNING"
  | "ACCESS_GRANTED"
  | "DOOR_OPEN"
  | "DOOR_CLOSING"
  | "ACCESS_DENIED";

export type RfidComponentId =
  | "reader"
  | "lcd"
  | "green-led"
  | "red-led"
  | "servo"
  | "controller"
  | "resistors"
  | "breadboard"
  | "battery"
  | "charger"
  | "boost"
  | "switch";
export type RfidAnnotationId = RfidComponentId | "door";

export type RfidView = "front" | "rear" | "top" | "right" | "left";

export type RfidComponent = {
  id: RfidComponentId;
  registryId: string;
  view: RfidView[];
  side: "left" | "right";
  focusView: RfidView;
  en: { title: string; description: string };
  lo: { title: string; description: string };
};

export const RFID_COMPONENTS: RfidComponent[] = [
  {
    id: "lcd", registryId: "lcd-16x2", view: ["front", "left", "top"], side: "right", focusView: "front",
    en: { title: "LCD 16×2 Display", description: "The modeled blue display shows the current simulated access message." },
    lo: { title: "ຈໍ LCD 16×2", description: "ຈໍສີຟ້າທີ່ສ້າງໄວ້ໃນແບບຈຳລອງ ສະແດງຂໍ້ຄວາມສະຖານະການເຂົ້າໃຊ້." },
  },
  {
    id: "reader", registryId: "rfid-reader", view: ["front", "right", "top"], side: "left", focusView: "right",
    en: { title: "RFID Reader", description: "The modeled reader board is the target for the local card scan interaction." },
    lo: { title: "ເຄື່ອງອ່ານ RFID", description: "ແຜງອ່ານທີ່ສ້າງໄວ້ໃນແບບຈຳລອງ ແມ່ນຈຸດຮັບການສະແກນບັດພາຍໃນເຄື່ອງ." },
  },
  {
    id: "controller", registryId: "arduino-uno", view: ["rear", "left", "top"], side: "left", focusView: "rear",
    en: { title: "Arduino Uno", description: "The board is shown as a project component; the playground does not connect to a physical controller." },
    lo: { title: "ແຜງຄວບຄຸມ Arduino Uno", description: "ແຜງວົງຈອນສະແດງເປັນສ່ວນໜຶ່ງຂອງໂຄງການ; ໜ້າທົດລອງນີ້ບໍ່ໄດ້ເຊື່ອມຕໍ່ກັບແຜງຈິງ." },
  },
  {
    id: "servo", registryId: "servo-motor", view: ["rear", "right", "top"], side: "right", focusView: "rear",
    en: { title: "Servo Motor", description: "The model includes a servo-shaped component near the door mechanism. Door movement is simulated locally." },
    lo: { title: "ມໍເຕີ Servo", description: "ແບບຈຳລອງມີຊິ້ນສ່ວນຮູບຊົງ Servo ຢູ່ໃກ້ກົນໄກປະຕູ. ການເຄື່ອນຂອງປະຕູແມ່ນຈຳລອງພາຍໃນເວັບ." },
  },
  {
    id: "green-led", registryId: "green-led", view: ["front", "right", "top"], side: "left", focusView: "front",
    en: { title: "Green LED", description: "Lights during an authorized-card result in this local simulation." },
    lo: { title: "LED ສີຂຽວ", description: "ຈະສະຫວ່າງເມື່ອການຈຳລອງບັດອະນຸຍາດ." },
  },
  {
    id: "red-led", registryId: "red-led", view: ["front", "right", "top"], side: "right", focusView: "front",
    en: { title: "Red LED", description: "Lights during a rejected-card result in this local simulation." },
    lo: { title: "LED ສີແດງ", description: "ຈະສະຫວ່າງເມື່ອການຈຳລອງບັດຖືກປະຕິເສດ." },
  },
  {
    id: "resistors", registryId: "resistors", view: ["front", "right", "top"], side: "left", focusView: "front",
    en: { title: "Resistors", description: "The two modeled resistors are focused together as one component group." },
    lo: { title: "ຕົວຕ້ານທານ", description: "ຕົວຕ້ານທານສອງອັນໃນແບບຈຳລອງ ຖືກເລືອກແລະສະແດງຮ່ວມກັນເປັນກຸ່ມດຽວ." },
  },
  {
    id: "breadboard", registryId: "breadboard", view: ["rear", "left"], side: "right", focusView: "rear",
    en: { title: "Breadboard", description: "A visible prototyping-board component in the approved model." },
    lo: { title: "Breadboard", description: "ຊິ້ນສ່ວນແຜງທົດລອງທີ່ເຫັນໄດ້ໃນແບບຈຳລອງທີ່ອະນຸມັດ." },
  },
  {
    id: "battery", registryId: "battery-holder", view: ["rear", "left", "top"], side: "left", focusView: "rear",
    en: { title: "Battery Holder", description: "The modeled holder and cells are a visual representation of the project interior." },
    lo: { title: "ຖານໃສ່ແບັດເຕີຣີ", description: "ຖານໃສ່ແລະແບັດເຕີຣີໃນແບບຈຳລອງ ໃຊ້ສະແດງພາຍໃນໂຄງການ." },
  },
  {
    id: "charger", registryId: "usb-c-charger", view: ["rear", "left", "top"], side: "right", focusView: "rear",
    en: { title: "USB-C Charging Module", description: "The model includes a USB-C charging module. Electrical behavior is not simulated." },
    lo: { title: "ໂມດູນສາກໄຟ USB-C", description: "ແບບຈຳລອງມີໂມດູນສາກ USB-C; ບໍ່ໄດ້ຈຳລອງການເຮັດວຽກທາງໄຟຟ້າ." },
  },
  {
    id: "boost", registryId: "boost-converter", view: ["rear", "left"], side: "left", focusView: "rear",
    en: { title: "Boost Converter", description: "The model includes a separate boost-converter-shaped board; its electrical behavior is not simulated." },
    lo: { title: "ວົງຈອນ Boost Converter", description: "ແບບຈຳລອງມີແຜງຮູບຊົງ Boost Converter ແຍກຕ່າງຫາກ; ບໍ່ໄດ້ຈຳລອງການເຮັດວຽກທາງໄຟຟ້າ." },
  },
  {
    id: "switch", registryId: "power-switch", view: ["rear", "left"], side: "right", focusView: "rear",
    en: { title: "Rocker Switch", description: "The modeled rocker switch is shown as a project component; it has no electrical effect in this demo." },
    lo: { title: "ສະວິດໄຟ", description: "ສະວິດແບບ rocker ໃນແບບຈຳລອງສະແດງເປັນຊິ້ນສ່ວນໂຄງການ; ບໍ່ໄດ້ຄວບຄຸມໄຟຟ້າໃນການຈຳລອງນີ້." },
  },
];

export type CameraPreset = "front" | "rear" | "top" | "circuit" | "reset";
export type CameraCommand = { id: number; preset: CameraPreset };

export type AnnotationBindings = {
  labels: MutableRefObject<Partial<Record<RfidAnnotationId, HTMLElement | null>>>;
  lines: MutableRefObject<Partial<Record<RfidAnnotationId, SVGLineElement | null>>>;
  paths?: MutableRefObject<Partial<Record<RfidAnnotationId, SVGPathElement | null>>>;
  anchors?: MutableRefObject<Partial<Record<RfidAnnotationId, SVGCircleElement | null>>>;
};

