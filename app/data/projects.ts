export type ProjectLanguage = "en" | "lo";

export interface ProjectCopy {
  title: string;
  category: string;
  shortDescription: string;
  details: string;
  status?: string;
}

export type ProjectCover =
  | {
      kind: "photo";
      src: string;
      alt: string;
      position?: string;
    }
  | {
      kind: "illustration";
      variant: "attendance" | "gestures" | "restaurant";
    };

export interface PortfolioProject {
  id: string;
  technologies: readonly string[];
  cover: ProjectCover;
  copy: Record<ProjectLanguage, ProjectCopy>;
}

export const projectUiCopy: Record<ProjectLanguage, {
  eyebrow: string;
  titleLead: string;
  titleEmphasis: string;
  description: string;
  viewProject: string;
  viewDetails: string;
  explore3d: string;
  illustrative: string;
  close: string;
  technologies: string;
  projectDetails: string;
}> = {
  en: {
    eyebrow: "Selected projects",
    titleLead: "From ideas to",
    titleEmphasis: "useful systems.",
    description: "Academic and personal work across web development and connected devices.",
    viewProject: "View project",
    viewDetails: "View details",
    explore3d: "Explore in 3D",
    illustrative: "Illustrative cover",
    close: "Close project details",
    technologies: "Technologies",
    projectDetails: "Project details",
  },
  lo: {
    eyebrow: "ຜົນງານທີ່ເລືອກ",
    titleLead: "ຈາກແນວຄິດສູ່",
    titleEmphasis: "ລະບົບທີ່ໃຊ້ງານໄດ້",
    description: "ຜົນງານດ້ານ web development ແລະ connected devices.",
    viewProject: "ເບິ່ງໂຄງການ",
    viewDetails: "ເບິ່ງລາຍລະອຽດ",
    explore3d: "ສຳຫຼວດແບບ 3D",
    illustrative: "ຮູບປະກອບແນວຄິດ",
    close: "ປິດລາຍລະອຽດໂຄງການ",
    technologies: "ເຕັກໂນໂລຊີ",
    projectDetails: "ລາຍລະອຽດໂຄງການ",
  },
};

export const portfolioProjects: readonly PortfolioProject[] = [
  {
    id: "bluetooth-rc-car",
    technologies: ["Arduino", "Bluetooth", "DC motors"],
    cover: {
      kind: "photo",
      src: "/portfolio/projects/bluetooth-rc-car.webp",
      alt: "Bluetooth controlled four-wheel car project",
      position: "center 54%",
    },
    copy: {
      en: {
        title: "Bluetooth RC Car",
        category: "Robotics",
        shortDescription: "A four-wheel car that responds to wireless driving commands.",
        details: "A Bluetooth module receives the commands. The controller passes them to a motor driver wired to the wheels.",
      },
      lo: {
        title: "ລົດບັງຄັບ Bluetooth",
        category: "ຫຸ່ນຍົນ",
        shortDescription: "ລົດສີ່ລໍ້ທີ່ຮັບຄຳສັ່ງຂັບເຄື່ອນແບບໄຮ້ສາຍ.",
        details: "ໂມດູນ Bluetooth ຮັບຄຳສັ່ງ ແລ້ວບອດຄວບຄຸມສົ່ງສັນຍານໄປຫາວົງຈອນຂັບມໍເຕີທີ່ຕໍ່ກັບລໍ້.",
      },
    },
  },
  {
    id: "rfid-door-lock",
    technologies: ["Arduino", "RFID", "LCD", "LED"],
    cover: {
      kind: "photo",
      src: "/portfolio/projects/rfid-door-lock.webp",
      alt: "RFID door lock prototype with an LCD and status indicator",
      position: "center 52%",
    },
    copy: {
      en: {
        title: "RFID Door Lock",
        category: "Access control",
        shortDescription: "An Arduino access-control system using RFID card registration, verification and door unlocking.",
        details: "The photograph shows a rejected card. The LCD explains the result and a red indicator lights beside the door.",
      },
      lo: {
        title: "ລະບົບລັອກປະຕູ RFID",
        category: "ລະບົບຄວບຄຸມການເຂົ້າອອກ",
        shortDescription: "ລະບົບ Arduino ທີ່ໃຊ້ບັດ RFID ສຳລັບລົງທະບຽນ, ກວດສອບ ແລະ ປົດລັອກປະຕູ.",
        details: "ໃນຮູບນີ້ ລະບົບປະຕິເສດບັດ. ຈໍ LCD ສະແດງຂໍ້ຄວາມ ແລະ ໄຟສີແດງຂ້າງປະຕູຕິດຂຶ້ນ.",
      },
    },
  },
  {
    id: "smart-compost",
    technologies: ["micro:bit", "ESP8266", "DHT11", "Soil moisture"],
    cover: {
      kind: "photo",
      src: "/portfolio/projects/smart-compost.webp",
      alt: "Smart compost prototype and its sensor monitoring display",
      position: "center 50%",
    },
    copy: {
      en: {
        title: "Smart Compost",
        category: "IoT / Environment",
        shortDescription: "A composting prototype connects a mixing drum to a monitoring dashboard.",
        details: "The micro:bit reads temperature and moisture sensors. An ESP8266 sends readings to the dashboard beside the drum.",
      },
      lo: {
        title: "ຖັງໝັກປຸ໋ຍອັດສະລິຍະ",
        category: "IoT / ສິ່ງແວດລ້ອມ",
        shortDescription: "ຕົ້ນແບບຖັງໝັກເສດອາຫານທີ່ເຊື່ອມກັບໜ້າຈໍຕິດຕາມຂໍ້ມູນ.",
        details: "micro:bit ອ່ານຄ່າອຸນຫະພູມ ແລະ ຄວາມຊຸ່ມ. ESP8266 ສົ່ງຄ່າໄປສະແດງໃນ Dashboard ຂ້າງຖັງໝັກ.",
      },
    },
  },
  {
    id: "face-recognition-attendance",
    technologies: ["NestJS", "React", "Prisma", "PostgreSQL", "Socket.IO"],
    cover: { kind: "illustration", variant: "attendance" },
    copy: {
      en: {
        title: "Face Recognition Attendance System",
        category: "Computer vision",
        status: "In development",
        shortDescription: "An attendance system in development for office check-ins and check-outs.",
        details: "The design separates the camera station, admin dashboard and employee portal. Face recognition is being developed as the check-in method.",
      },
      lo: {
        title: "ລະບົບລົງເວລາດ້ວຍໃບໜ້າ",
        category: "Computer vision",
        status: "ກຳລັງພັດທະນາ",
        shortDescription: "ລະບົບລົງເວລາເຂົ້າອອກວຽກທີ່ກຳລັງພັດທະນາ.",
        details: "ແຜນອອກແບບແຍກຈຸດສະແກນ, ໜ້າຜູ້ດູແລ ແລະ ໜ້າພະນັກງານ. ສ່ວນຈົດຈຳໃບໜ້າຍັງຢູ່ໃນຂັ້ນພັດທະນາ.",
      },
    },
  },
  {
    id: "face-detection-hand-gesture-control",
    technologies: ["JavaScript", "MediaPipe", "face-api.js", "Vite"],
    cover: { kind: "illustration", variant: "gestures" },
    copy: {
      en: {
        title: "Face Detection & Hand Gesture Control",
        category: "Computer vision",
        shortDescription: "A webcam turns hand gestures into menu controls.",
        details: "An open palm shows the menu. A closed fist hides it. Pointing at a button for 1.5 seconds selects it.",
      },
      lo: {
        title: "ການກວດຈັບໃບໜ້າ ແລະ ທ່າທາງມື",
        category: "Computer vision",
        shortDescription: "ໃຊ້ທ່າທາງມືຜ່ານກ້ອງເພື່ອຄວບຄຸມເມນູ.",
        details: "ແບມືເພື່ອເປີດເມນູ ກຳມືເພື່ອປິດ ແລະ ຊີ້ປຸ່ມຄ້າງໄວ້ 1.5 ວິນາທີເພື່ອເລືອກ.",
      },
    },
  },
  {
    id: "restaurant-web-application",
    technologies: ["Node.js", "PostgreSQL", "GitHub"],
    cover: { kind: "illustration", variant: "restaurant" },
    copy: {
      en: {
        title: "Restaurant Web Application",
        category: "Web application",
        shortDescription: "A dynamic web application for restaurant management.",
        details: "Developed using Node.js, PostgreSQL and GitHub, with a focus on clear backend logic and practical workflows.",
      },
      lo: {
        title: "ເວັບແອັບພິເຄຊັນຈັດການຮ້ານອາຫານ",
        category: "Web application",
        shortDescription: "ເວັບແອັບສຳລັບຈັດການຮ້ານອາຫານ.",
        details: "ພັດທະນາດ້ວຍ Node.js, PostgreSQL ແລະ GitHub ໂດຍເນັ້ນ logic ຝັ່ງ backend ແລະ workflow ທີ່ໃຊ້ງານໄດ້ຈິງ.",
      },
    },
  },
];
