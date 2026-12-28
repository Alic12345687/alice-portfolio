import type { RfidComponentId } from "./rfidComponents";

export type RfidLocalizedCopy = Readonly<{ en: string; lo: string }>;

export type RfidComponentSupplement = Readonly<{
  responsibilities: RfidLocalizedCopy;
  howItWorks: RfidLocalizedCopy;
  projectRole: RfidLocalizedCopy;
  technicalNotes: RfidLocalizedCopy;
  relatedComponentIds: readonly RfidComponentId[];
}>;

/** Narrative content supplements the verified names, categories and model mapping in rfidComponentRegistry.ts. */
export const RFID_COMPONENT_SUPPLEMENTS = {
  lcd: {
    responsibilities: {
      en: "Presents the current scan result and door status in the model.",
      lo: "ສະແດງຜົນການສະແກນ ແລະ ສະຖານະປະຕູໃນແບບຈຳລອງ.",
    },
    howItWorks: {
      en: "The display is arranged as 16 character cells across two rows. The lab redraws its CanvasTexture only when simulation text changes.",
      lo: "ຈໍຈັດວາງເປັນ 16 ຊ່ອງຕໍ່ແຖວ ຈຳນວນ 2 ແຖວ. ໜ້າທົດລອງຈະວາດ CanvasTexture ໃໝ່ເມື່ອຂໍ້ຄວາມຈຳລອງປ່ຽນເທົ່ານັ້ນ.",
    },
    projectRole: {
      en: "Shows scan prompts, access feedback and the simulated door state. The changing text is a runtime layer separate from the original GLB text.",
      lo: "ສະແດງຄຳແນະນຳການສະແກນ, ຜົນອະນຸຍາດ ຫຼື ປະຕິເສດ ແລະ ສະຖານະປະຕູຈຳລອງ. ຂໍ້ຄວາມທີ່ປ່ຽນແມ່ນຊັ້ນ runtime ແຍກຈາກຂໍ້ຄວາມເດີມໃນ GLB.",
    },
    technicalNotes: {
      en: "16 columns × 2 rows, as identified by the project. The physical module revision and electrical interface are not documented.",
      lo: "16 ຊ່ອງ × 2 ແຖວ ຕາມຊື່ທີ່ລະບຸໃນໂຄງການ. ລຸ້ນຂອງໂມດູນຈິງ ແລະ ອິນເຕີເຟດໄຟຟ້າບໍ່ໄດ້ລະບຸ.",
    },
    relatedComponentIds: ["reader", "controller", "green-led", "red-led"],
  },
  reader: {
    responsibilities: {
      en: "Provides the scan target represented by the side-mounted reader assembly.",
      lo: "ເປັນຈຸດສະແກນທີ່ແທນດ້ວຍຊຸດເຄື່ອງອ່ານຢູ່ຝາດ້ານຂ້າງ.",
    },
    howItWorks: {
      en: "In this lab, a card reaching the reader hitbox starts a local simulated scan. No radio signal is read or transmitted.",
      lo: "ໃນໜ້າທົດລອງນີ້, ເມື່ອບັດເຂົ້າຮອດ hitbox ຂອງເຄື່ອງອ່ານ ຈະເລີ່ມການສະແກນຈຳລອງ. ບໍ່ໄດ້ອ່ານ ຫຼື ສົ່ງສັນຍານວິທະຍຸ.",
    },
    projectRole: {
      en: "Acts as the drop point for the draggable simulated RFID card and key fob.",
      lo: "ເປັນຈຸດວາງບັດ RFID ແລະ ພວງກະແຈຈຳລອງທີ່ສາມາດລາກໄດ້.",
    },
    technicalNotes: {
      en: "The reader variant, radio frequency, protocol, supported card type, pinout and electrical ratings are not specified in the available project references.",
      lo: "ເອກະສານໂຄງການທີ່ມີຢູ່ບໍ່ໄດ້ລະບຸລຸ້ນເຄື່ອງອ່ານ, ຄວາມຖີ່ວິທະຍຸ, ໂປຣໂຕຄອນ, ປະເພດບັດ, pinout ຫຼື ຄ່າໄຟຟ້າ.",
    },
    relatedComponentIds: ["controller", "lcd", "green-led", "red-led"],
  },
  controller: {
    responsibilities: {
      en: "Represents the controller board in the project model.",
      lo: "ແທນແຜງຄວບຄຸມໃນແບບຈຳລອງໂຄງການ.",
    },
    howItWorks: {
      en: "The model groups the board separately from its mapped jumper wires. Scan decisions on this page run in browser logic, not on the board.",
      lo: "ແບບຈຳລອງຈັດແຜງໄວ້ແຍກຈາກສາຍ Jumper ທີ່ຈັດແຜນແຍກໄວ້. ການຕັດສິນຜົນສະແກນໃນໜ້ານີ້ເຮັດໃນ browser, ບໍ່ໄດ້ເຮັດໃນແຜງຈິງ.",
    },
    projectRole: {
      en: "Shown as the project controller associated with the reader, display, indicators and door mechanism.",
      lo: "ສະແດງເປັນແຜງຄວບຄຸມຂອງໂຄງການ ທີ່ກ່ຽວຂ້ອງກັບເຄື່ອງອ່ານ, ຈໍ, ໄຟສະແດງຜົນ ແລະ ກົນໄກປະຕູ.",
    },
    technicalNotes: {
      en: "The model identifies an Arduino Uno group. Board revision, pin mapping, logic voltage and electrical ratings are not documented here.",
      lo: "ແບບຈຳລອງລະບຸກຸ່ມ Arduino Uno. ໜ້ານີ້ບໍ່ໄດ້ລະບຸລຸ້ນແຜງ, pin mapping, ແຮງດັນ logic ຫຼື ຄ່າໄຟຟ້າ.",
    },
    relatedComponentIds: ["reader", "servo", "lcd", "green-led", "red-led"],
  },
  servo: {
    responsibilities: {
      en: "Represents the servo-shaped assembly positioned near the door.",
      lo: "ແທນຊຸດຮູບຊົງ Servo ທີ່ວາງຢູ່ໃກ້ປະຕູ.",
    },
    howItWorks: {
      en: "The web simulation animates the door pivot after an authorized scan. It does not send commands to a physical servo.",
      lo: "ການຈຳລອງໃນເວັບເຄື່ອນປະຕູທີ່ pivot ຫຼັງຈາກສະແກນບັດທີ່ອະນຸຍາດ. ບໍ່ໄດ້ສົ່ງຄຳສັ່ງໄປຫາ Servo ຈິງ.",
    },
    projectRole: {
      en: "Visually connects the access result to the modeled door movement.",
      lo: "ສະແດງຄວາມກ່ຽວຂ້ອງລະຫວ່າງຜົນການເຂົ້າໃຊ້ ແລະ ການເຄື່ອນຂອງປະຕູໃນແບບຈຳລອງ.",
    },
    technicalNotes: {
      en: "The exact servo model, torque, speed, supply voltage and control signal are not specified.",
      lo: "ບໍ່ໄດ້ລະບຸລຸ້ນ Servo, ແຮງບິດ, ຄວາມໄວ, ແຮງດັນຈ່າຍ ຫຼື ສັນຍານຄວບຄຸມ.",
    },
    relatedComponentIds: ["controller", "reader"],
  },
  "green-led": {
    responsibilities: {
      en: "Indicates an authorized result in the local scan simulation.",
      lo: "ສະແດງຜົນອະນຸຍາດໃນການຈຳລອງສະແກນ.",
    },
    howItWorks: {
      en: "The lab changes the modeled LED emission and nearby light during the authorized state; this is a visual effect, not electrical control.",
      lo: "ໜ້າທົດລອງປ່ຽນຄ່າແສງຂອງ LED ໃນແບບຈຳລອງ ແລະ ແສງໃກ້ຄຽງເມື່ອອະນຸຍາດ; ນີ້ແມ່ນເອັບເຟັກພາບ, ບໍ່ແມ່ນການຄວບຄຸມໄຟຟ້າ.",
    },
    projectRole: {
      en: "Provides the green visual feedback paired with the authorized-card LCD message.",
      lo: "ໃຫ້ຜົນຕອບຮັບສີຂຽວຄູ່ກັບຂໍ້ຄວາມອະນຸຍາດເທິງຈໍ LCD.",
    },
    technicalNotes: {
      en: "The GLB maps a green emitter, leads and heat-shrink meshes. LED part number, forward voltage and current are not documented.",
      lo: "GLB ຈັດແຜນຫຼອດສີຂຽວ, ຂາສາຍ ແລະ ເມຊທໍ່ຫົດ. ບໍ່ໄດ້ລະບຸເບີ LED, ແຮງດັນ forward ຫຼື ກະແສ.",
    },
    relatedComponentIds: ["red-led", "resistors", "controller", "lcd"],
  },
  "red-led": {
    responsibilities: {
      en: "Indicates a rejected result in the local scan simulation.",
      lo: "ສະແດງຜົນປະຕິເສດໃນການຈຳລອງສະແກນ.",
    },
    howItWorks: {
      en: "The lab changes the modeled LED emission and nearby light during the rejected state; this is a visual effect, not electrical control.",
      lo: "ໜ້າທົດລອງປ່ຽນຄ່າແສງຂອງ LED ໃນແບບຈຳລອງ ແລະ ແສງໃກ້ຄຽງເມື່ອປະຕິເສດ; ນີ້ແມ່ນເອັບເຟັກພາບ, ບໍ່ແມ່ນການຄວບຄຸມໄຟຟ້າ.",
    },
    projectRole: {
      en: "Provides the red visual feedback paired with the rejected-card LCD message.",
      lo: "ໃຫ້ຜົນຕອບຮັບສີແດງຄູ່ກັບຂໍ້ຄວາມປະຕິເສດເທິງຈໍ LCD.",
    },
    technicalNotes: {
      en: "The GLB maps a red emitter, leads and heat-shrink meshes. LED part number, forward voltage and current are not documented.",
      lo: "GLB ຈັດແຜນຫຼອດສີແດງ, ຂາສາຍ ແລະ ເມຊທໍ່ຫົດ. ບໍ່ໄດ້ລະບຸເບີ LED, ແຮງດັນ forward ຫຼື ກະແສ.",
    },
    relatedComponentIds: ["green-led", "resistors", "controller", "lcd"],
  },
  resistors: {
    responsibilities: {
      en: "Represents the two resistor meshes mapped with the LED assemblies.",
      lo: "ແທນເມຊຕົວຕ້ານທານ 2 ອັນທີ່ຈັດແຜນຮ່ວມກັບຊຸດ LED.",
    },
    howItWorks: {
      en: "A resistor can limit current in an LED circuit. The model registry maps one resistor under each LED assembly, but the demo does not simulate current.",
      lo: "ຕົວຕ້ານທານສາມາດຈຳກັດກະແສໃນວົງຈອນ LED. ທະບຽນແບບຈຳລອງຈັດແຜນຕົວຕ້ານທານ 1 ອັນໄວ້ໃຕ້ແຕ່ລະຊຸດ LED, ແຕ່ການຈຳລອງບໍ່ໄດ້ຄຳນວນກະແສ.",
    },
    projectRole: {
      en: "Groups the two modelled LED resistors so they can be inspected together.",
      lo: "ຈັດກຸ່ມຕົວຕ້ານທານ LED ທັງສອງໃນແບບຈຳລອງ ເພື່ອໃຫ້ສຳຫຼວດຮ່ວມກັນໄດ້.",
    },
    technicalNotes: {
      en: "Two resistor meshes are identified in the GLB. Their resistance values, tolerances and physical circuit connections are not documented.",
      lo: "GLB ລະບຸເມຊຕົວຕ້ານທານ 2 ອັນ. ບໍ່ໄດ້ລະບຸຄ່າຄວາມຕ້ານທານ, tolerance ຫຼື ຈຸດຕໍ່ວົງຈອນຈິງ.",
    },
    relatedComponentIds: ["green-led", "red-led", "breadboard", "controller"],
  },
  breadboard: {
    responsibilities: {
      en: "Represents the breadboard assembly visible in the model.",
      lo: "ແທນຊຸດ Breadboard ທີ່ເຫັນໄດ້ໃນແບບຈຳລອງ.",
    },
    howItWorks: {
      en: "On a typical solderless breadboard, internal contacts connect inserted component leads. Those electrical connections are not simulated in this lab.",
      lo: "ໂດຍທົ່ວໄປ Breadboard ແບບບໍ່ຕ້ອງບັດກົ່ວຈະໃຊ້ຈຸດສຳຜັດພາຍໃນເຊື່ອມຂາອຸປະກອນ. ໜ້າທົດລອງນີ້ບໍ່ໄດ້ຈຳລອງການເຊື່ອມໄຟຟ້າ.",
    },
    projectRole: {
      en: "Provides a visual reference for the project's prototyping area and nearby circuit parts.",
      lo: "ໃຊ້ເປັນຈຸດອ້າງອີງທາງພາບສຳລັບພື້ນທີ່ຕໍ່ທົດລອງ ແລະ ອຸປະກອນວົງຈອນໃກ້ຄຽງ.",
    },
    technicalNotes: {
      en: "The GLB contains the board surface and 113 individual hole or contact meshes. This is model geometry, not a verified physical board size or layout.",
      lo: "GLB ມີພື້ນແຜງ ແລະ ເມຊຮູ ຫຼື ຈຸດສຳຜັດ 113 ອັນ. ນີ້ແມ່ນເລຂາຄະນິດໃນແບບຈຳລອງ, ບໍ່ແມ່ນຂະໜາດ ຫຼື ຮູບແບບຂອງແຜງຈິງທີ່ຢືນຢັນແລ້ວ.",
    },
    relatedComponentIds: ["controller", "reader", "resistors"],
  },
  battery: {
    responsibilities: {
      en: "Represents the battery-holder assembly shown inside the model.",
      lo: "ແທນຊຸດຖານໃສ່ແບັດເຕີຣີທີ່ສະແດງຢູ່ພາຍໃນແບບຈຳລອງ.",
    },
    howItWorks: {
      en: "A holder positions cells for a circuit. The model groups the holder with two battery-cell meshes; the web demo has no simulated power path.",
      lo: "ຖານໃສ່ຈັດວາງແບັດເຕີຣີໃຫ້ກັບວົງຈອນ. ແບບຈຳລອງຈັດຖານກັບເມຊແບັດ 2 ກ້ອນ; ເວັບເດໂມບໍ່ໄດ້ຈຳລອງເສັ້ນທາງຈ່າຍໄຟ.",
    },
    projectRole: {
      en: "Makes the modeled power assembly available for inspection alongside the charging and conversion modules.",
      lo: "ເຮັດໃຫ້ສາມາດສຳຫຼວດຊຸດຈ່າຍໄຟໃນແບບຈຳລອງ ຄຽງຄູ່ກັບໂມດູນສາກ ແລະ ແປງໄຟ.",
    },
    technicalNotes: {
      en: "The GLB group includes two modeled cells identified as 18650. This does not confirm the physical pack, wiring, chemistry or voltage.",
      lo: "ກຸ່ມໃນ GLB ມີເມຊແບັດ 2 ກ້ອນທີ່ລະບຸເປັນ 18650. ນີ້ບໍ່ໄດ້ຢືນຢັນຊຸດແບັດຈິງ, ການຕໍ່ສາຍ, ເຄມີສາດ ຫຼື ແຮງດັນ.",
    },
    relatedComponentIds: ["charger", "boost", "switch"],
  },
  charger: {
    responsibilities: {
      en: "Represents the separate USB-C charging module geometry.",
      lo: "ແທນຮູບຊົງໂມດູນສາກ USB-C ທີ່ແຍກຢູ່ໃນແບບຈຳລອງ.",
    },
    howItWorks: {
      en: "A charging module manages charging in hardware. Here it is geometry only; charging behavior is not simulated.",
      lo: "ໃນຮາດແວ ໂມດູນສາກຈະຄວບຄຸມການສາກ. ໃນໜ້ານີ້ມີພຽງເລຂາຄະນິດ; ບໍ່ໄດ້ຈຳລອງການສາກ.",
    },
    projectRole: {
      en: "Documents the modeled charging part beside the battery-holder assembly.",
      lo: "ສະແດງສ່ວນໂມດູນສາກໃນແບບຈຳລອງ ທີ່ຢູ່ຄຽງກັບຖານແບັດເຕີຣີ.",
    },
    technicalNotes: {
      en: "The module variant, charging IC, input range, charge current and battery compatibility are not specified.",
      lo: "ບໍ່ໄດ້ລະບຸລຸ້ນໂມດູນ, IC ສາກ, ຊ່ວງ input, ກະແສສາກ ຫຼື ຄວາມເຂົ້າກັນໄດ້ກັບແບັດ.",
    },
    relatedComponentIds: ["battery", "boost", "switch"],
  },
  boost: {
    responsibilities: {
      en: "Represents the separate DC-DC boost-converter assembly in the GLB.",
      lo: "ແທນຊຸດ DC-DC boost converter ທີ່ແຍກຢູ່ໃນ GLB.",
    },
    howItWorks: {
      en: "A boost converter raises a DC input to a higher output. No voltage conversion or electrical behavior is simulated here.",
      lo: "Boost converter ເພີ່ມແຮງດັນ DC ຂາເຂົ້າໃຫ້ສູງຂຶ້ນທີ່ຂາອອກ. ໜ້ານີ້ບໍ່ໄດ້ຈຳລອງການແປງແຮງດັນ ຫຼື ພຶດຕິກຳໄຟຟ້າ.",
    },
    projectRole: {
      en: "Keeps the modeled conversion stage inspectable near the battery and controller assemblies.",
      lo: "ເຮັດໃຫ້ສາມາດສຳຫຼວດຂັ້ນຕອນແປງໄຟໃນແບບຈຳລອງ ໃກ້ກັບຊຸດແບັດ ແລະ ແຜງຄວບຄຸມ.",
    },
    technicalNotes: {
      en: "The converter model, input/output range, setpoint and current rating are not documented.",
      lo: "ບໍ່ໄດ້ລະບຸລຸ້ນ converter, ຊ່ວງ input/output, ຄ່າແຮງດັນທີ່ຕັ້ງ ຫຼື ຄ່າກະແສ.",
    },
    relatedComponentIds: ["battery", "charger", "switch", "controller"],
  },
  switch: {
    responsibilities: {
      en: "Represents the rocker-style power switch visible in the model.",
      lo: "ແທນສະວິດໄຟແບບ rocker ທີ່ເຫັນໃນແບບຈຳລອງ.",
    },
    howItWorks: {
      en: "A physical rocker switch opens or closes a circuit. The modeled switch does not change the web simulation state.",
      lo: "ສະວິດ rocker ຈິງຈະເປີດ ຫຼື ຕັດວົງຈອນ. ສະວິດໃນແບບຈຳລອງບໍ່ໄດ້ປ່ຽນສະຖານະການຈຳລອງໃນເວັບ.",
    },
    projectRole: {
      en: "Provides a visual reference for the project's power control; it has no electrical effect in this demo.",
      lo: "ໃຊ້ເປັນຈຸດອ້າງອີງທາງພາບສຳລັບການຄວບຄຸມໄຟໃນໂຄງການ; ບໍ່ມີຜົນຕໍ່ໄຟຟ້າໃນເດໂມນີ້.",
    },
    technicalNotes: {
      en: "Switch model, pole count, contact rating and wiring are not specified in the available references.",
      lo: "ເອກະສານທີ່ມີຢູ່ບໍ່ໄດ້ລະບຸລຸ້ນສະວິດ, ຈຳນວນຂົ້ວ, ຄ່າຮັບກະແສ ຫຼື ການຕໍ່ສາຍ.",
    },
    relatedComponentIds: ["battery", "charger", "boost", "controller"],
  },
} satisfies Record<RfidComponentId, RfidComponentSupplement>;
