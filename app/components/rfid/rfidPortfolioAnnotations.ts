import type { RfidAnnotationId, RfidView } from "./rfidComponents";

export type RfidPortfolioAnnotationSpec = Readonly<{
  id: RfidAnnotationId;
  nodeNames: readonly string[];
  view: readonly RfidView[];
  side: "left" | "right";
  priority: number;
}>;

// Small anchors for the production viewer. Node names were checked against the
// existing GLB component registry so this path does not import the lab registry.
export const RFID_PORTFOLIO_ANNOTATIONS: readonly RfidPortfolioAnnotationSpec[] = [
  { id: "lcd", nodeNames: ["LCD16x2"], view: ["front", "left", "top"], side: "left", priority: 1 },
  { id: "reader", nodeNames: ["RFIDReader"], view: ["front", "right", "top"], side: "left", priority: 2 },
  { id: "green-led", nodeNames: ["Detail073", "Detail074"], view: ["front", "right", "top"], side: "right", priority: 3 },
  { id: "door", nodeNames: ["DoorPivot"], view: ["front", "left", "right"], side: "right", priority: 4 },
  { id: "controller", nodeNames: ["ArduinoUno"], view: ["rear", "left", "top"], side: "left", priority: 1 },
  { id: "servo", nodeNames: ["Servo"], view: ["rear", "right", "top"], side: "right", priority: 2 },
  { id: "breadboard", nodeNames: ["Breadboard"], view: ["rear", "left"], side: "right", priority: 3 },
  { id: "battery", nodeNames: ["BatteryHolder"], view: ["rear", "left", "top"], side: "left", priority: 4 },
  { id: "charger", nodeNames: ["USB-C_Charger"], view: ["rear", "left", "top"], side: "right", priority: 5 },
  { id: "boost", nodeNames: ["Boost"], view: ["rear", "left"], side: "left", priority: 6 },
  { id: "switch", nodeNames: ["RockerSwitch"], view: ["rear", "left"], side: "right", priority: 7 },
  { id: "resistors", nodeNames: ["Resistor", "Resistor001"], view: ["rear", "right", "top"], side: "left", priority: 8 },
];

export const RFID_PORTFOLIO_ANNOTATION_NAMES = {
  "green-led": { en: "Status LEDs", lo: "\u0EC4\u0E9F LED \u0EAA\u0EB0\u0E96\u0EB2\u0E99\u0EB0" },
  door: { en: "Door", lo: "\u0E9B\u0EB0\u0E95\u0EB9" },
} as const;
