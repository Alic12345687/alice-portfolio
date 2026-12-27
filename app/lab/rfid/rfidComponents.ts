import type { MutableRefObject } from "react";

export type RfidCard = "authorized" | "unauthorized";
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
  | "breadboard"
  | "battery"
  | "charger"
  | "boost"
  | "switch"
  | "door";

export type RfidView = "front" | "rear" | "top" | "right" | "left";

export type RfidComponent = {
  id: RfidComponentId;
  objectName: string;
  view: RfidView[];
  side: "left" | "right";
  en: { title: string; description: string };
  lo: { title: string; description: string };
};

export const RFID_COMPONENTS: RfidComponent[] = [
  {
    id: "reader", objectName: "RFIDReader", view: ["front", "right", "top"], side: "left",
    en: { title: "RFID Reader", description: "The modeled reader board is the target for the local card scan interaction." },
    lo: { title: "ເຄື່ອງອ່ານ RFID", description: "ແຜງອ່ານທີ່ສ້າງໄວ້ໃນແບບຈຳລອງ ແມ່ນຈຸດຮັບການສະແກນບັດພາຍໃນເຄື່ອງ." },
  },
  {
    id: "lcd", objectName: "LCD16x2", view: ["front", "left", "top"], side: "right",
    en: { title: "LCD 16×2", description: "The modeled blue display shows the current simulated access message." },
    lo: { title: "ຈໍ LCD 16×2", description: "ຈໍສີຟ້າທີ່ສ້າງໄວ້ໃນແບບຈຳລອງ ສະແດງຂໍ້ຄວາມສະຖານະການເຂົ້າໃຊ້." },
  },
  {
    id: "green-led", objectName: "GreenLED", view: ["front", "right", "top"], side: "left",
    en: { title: "Green LED", description: "Lights during an authorized-card result in this local simulation." },
    lo: { title: "LED ສີຂຽວ", description: "ຈະສະຫວ່າງເມື່ອການຈຳລອງບັດອະນຸຍາດ." },
  },
  {
    id: "red-led", objectName: "RedLED", view: ["front", "right", "top"], side: "right",
    en: { title: "Red LED", description: "Lights during a rejected-card result in this local simulation." },
    lo: { title: "LED ສີແດງ", description: "ຈະສະຫວ່າງເມື່ອການຈຳລອງບັດຖືກປະຕິເສດ." },
  },
  {
    id: "servo", objectName: "Servo", view: ["rear", "right", "top"], side: "right",
    en: { title: "Servo Motor", description: "The model includes a servo-shaped component near the door mechanism. Door movement is simulated locally." },
    lo: { title: "ມໍເຕີ Servo", description: "ແບບຈຳລອງມີຊິ້ນສ່ວນຮູບຊົງ Servo ຢູ່ໃກ້ກົນໄກປະຕູ. ການເຄື່ອນຂອງປະຕູແມ່ນຈຳລອງພາຍໃນເວັບ." },
  },
  {
    id: "controller", objectName: "ArduinoUno", view: ["rear", "left", "top"], side: "left",
    en: { title: "Arduino Controller", description: "The board is shown as a project component; the playground does not connect to a physical controller." },
    lo: { title: "ແຜງຄວບຄຸມ Arduino", description: "ແຜງວົງຈອນສະແດງເປັນສ່ວນໜຶ່ງຂອງໂຄງການ; ໜ້າທົດລອງນີ້ບໍ່ໄດ້ເຊື່ອມຕໍ່ກັບແຜງຈິງ." },
  },
  {
    id: "breadboard", objectName: "Breadboard", view: ["rear", "left"], side: "right",
    en: { title: "Breadboard", description: "A visible prototyping-board component in the approved model." },
    lo: { title: "Breadboard", description: "ຊິ້ນສ່ວນແຜງທົດລອງທີ່ເຫັນໄດ້ໃນແບບຈຳລອງທີ່ອະນຸມັດ." },
  },
  {
    id: "battery", objectName: "BatteryHolder", view: ["rear", "left", "top"], side: "left",
    en: { title: "Battery Holder", description: "The modeled holder and cells are a visual representation of the project interior." },
    lo: { title: "ຖານໃສ່ແບັດເຕີຣີ", description: "ຖານໃສ່ແລະແບັດເຕີຣີໃນແບບຈຳລອງ ໃຊ້ສະແດງພາຍໃນໂຄງການ." },
  },
  {
    id: "charger", objectName: "USB-C Charger", view: ["rear", "left", "top"], side: "right",
    en: { title: "USB-C Charging Module", description: "The model includes a USB-C charging module. Electrical behavior is not simulated." },
    lo: { title: "ໂມດູນສາກໄຟ USB-C", description: "ແບບຈຳລອງມີໂມດູນສາກ USB-C; ບໍ່ໄດ້ຈຳລອງການເຮັດວຽກທາງໄຟຟ້າ." },
  },
  {
    id: "boost", objectName: "Boost", view: ["rear", "left"], side: "left",
    en: { title: "Boost Converter", description: "The model includes a separate boost-converter-shaped board; its electrical behavior is not simulated." },
    lo: { title: "ວົງຈອນ Boost Converter", description: "ແບບຈຳລອງມີແຜງຮູບຊົງ Boost Converter ແຍກຕ່າງຫາກ; ບໍ່ໄດ້ຈຳລອງການເຮັດວຽກທາງໄຟຟ້າ." },
  },
  {
    id: "switch", objectName: "RockerSwitch", view: ["rear", "left"], side: "right",
    en: { title: "Power Switch", description: "The modeled rocker switch is shown as a project component; it has no electrical effect in this demo." },
    lo: { title: "ສະວິດໄຟ", description: "ສະວິດແບບ rocker ໃນແບບຈຳລອງສະແດງເປັນຊິ້ນສ່ວນໂຄງການ; ບໍ່ໄດ້ຄວບຄຸມໄຟຟ້າໃນການຈຳລອງນີ້." },
  },
  {
    id: "door", objectName: "DoorPanel", view: ["front", "right", "top"], side: "left",
    en: { title: "Door", description: "The door panel is attached to the model's DoorPivot and opens after an authorized simulated scan." },
    lo: { title: "ປະຕູ", description: "ແຜ່ນປະຕູເຊື່ອມຢູ່ກັບ DoorPivot ໃນແບບຈຳລອງ ແລະຈະເປີດຫຼັງຈາກສະແກນບັດທີ່ອະນຸຍາດ." },
  },
];

export type CameraPreset = "front" | "rear" | "top" | "circuit" | "reset";
export type CameraCommand = { id: number; preset: CameraPreset };

export type AnnotationBindings = {
  labels: MutableRefObject<Partial<Record<RfidComponentId, HTMLButtonElement | null>>>;
  lines: MutableRefObject<Partial<Record<RfidComponentId, SVGLineElement | null>>>;
};

