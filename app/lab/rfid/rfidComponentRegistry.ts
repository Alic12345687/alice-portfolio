/** Verified immutable mapping of public/models/rfid/RFID-v2.glb. Live runtime snapshots stay separate. */
export type RfidVec3 = readonly [number, number, number];
export type RfidQuaternion = readonly [number, number, number, number];
export type RfidMatrix4 = readonly [readonly [number, number, number, number], readonly [number, number, number, number], readonly [number, number, number, number], readonly [number, number, number, number]];
export type RfidNodeTransform = Readonly<{ glbNodeName: string; runtimeNodeName: string; localTransform: Readonly<{ matrix: RfidMatrix4; position: RfidVec3; quaternionXYZW: RfidQuaternion; scale: RfidVec3 }>; worldTransform: Readonly<{ matrix: RfidMatrix4; position: RfidVec3; quaternionXYZW: RfidQuaternion; scale: RfidVec3 }>; pivotWorld: RfidVec3 }>;
export type RfidComponentCategory = "access-control" | "electronics" | "power" | "wiring" | "structure" | "decor" | "environment";
export type RfidComponentMetadata = Readonly<{ id: string; nameEn: string; nameLo: string; descriptionEn: string; descriptionLo: string; category: RfidComponentCategory; rootNodeNames: readonly string[]; runtimeRootNodeNames: readonly string[]; transformTargets: readonly string[]; runtimeTransformTargets: readonly string[]; meshNames: readonly string[]; runtimeMeshNames: readonly string[]; meshCount: number; triangleCount: number; materialAssignments: readonly Readonly<{ name: string; sharedNodeUseCount: number | null }>[]; originalTransform: readonly RfidNodeTransform[]; boundingBox: Readonly<{ min: RfidVec3; max: RfidVec3; center: RfidVec3; size: RfidVec3 }>; focusTarget: RfidVec3; proposedExplodedOffset: RfidVec3; mappingNotes?: readonly string[] }>;
export type RfidRuntimeTransformSnapshot = Readonly<{ position: RfidVec3; quaternion: RfidQuaternion; scale: RfidVec3; matrixWorld: RfidMatrix4 }>;
export type RfidRuntimeTransformMap = ReadonlyMap<string, RfidRuntimeTransformSnapshot>;

export const RFID_COMPONENT_REGISTRY = [
  {
    "id": "lcd-16x2",
    "nameEn": "LCD 16×2 display",
    "nameLo": "ຈໍ LCD 16×2",
    "descriptionEn": "This GLB assembly contains the display frame, LCDScreen and static LCDText nodes. Dynamic scan text is a separate runtime overlay.",
    "descriptionLo": "ຊຸດ GLB ນີ້ມີກອບຈໍ, LCDScreen ແລະ LCDText ແບບຄົງທີ່. ຂໍ້ຄວາມສະແກນແບບເຄື່ອນໄຫວເປັນຊັ້ນ runtime ແຍກຕ່າງຫາກ.",
    "category": "electronics",
    "rootNodeNames": [
      "LCD16x2"
    ],
    "runtimeRootNodeNames": [
      "LCD16x2"
    ],
    "transformTargets": [
      "LCD16x2"
    ],
    "runtimeTransformTargets": [
      "LCD16x2"
    ],
    "meshNames": [
      "Detail.068",
      "Detail.069",
      "Detail.070",
      "Detail.071",
      "LCDScreen",
      "LCDText",
      "LCDText.001",
      "Panel.069",
      "Panel.070"
    ],
    "runtimeMeshNames": [
      "Detail068",
      "Detail069",
      "Detail070",
      "Detail071",
      "LCDScreen",
      "LCDText",
      "LCDText001",
      "Panel069",
      "Panel070"
    ],
    "meshCount": 9,
    "triangleCount": 3305,
    "materialAssignments": [
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "BlueLCD",
        "sharedNodeUseCount": 1
      },
      {
        "name": "Characters",
        "sharedNodeUseCount": 2
      },
      {
        "name": "Pine",
        "sharedNodeUseCount": 10
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "LCD16x2",
        "runtimeNodeName": "LCD16x2",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -2.9000001,
        2.1499999,
        1.3100001
      ],
      "max": [
        -0.1,
        3.0699999,
        1.531
      ],
      "center": [
        -1.5000000500000001,
        2.6099999,
        1.4205000499999998
      ],
      "size": [
        2.8000001,
        0.9199999999999999,
        0.22099990000000003
      ]
    },
    "focusTarget": [
      -1.5000000500000001,
      2.6099999,
      1.4205000499999998
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.28
    ]
  },
  {
    "id": "rfid-reader",
    "nameEn": "RFID reader",
    "nameLo": "ເຄື່ອງອ່ານ RFID",
    "descriptionEn": "The modeled reader assembly is on the side wall and is the target for the local scan interaction.",
    "descriptionLo": "ຊຸດເຄື່ອງອ່ານ RFID ຢູ່ຝາດ້ານຂ້າງ ແລະ ເປັນຈຸດຮັບການສະແກນໃນແບບຈຳລອງ.",
    "category": "access-control",
    "rootNodeNames": [
      "RFIDReader"
    ],
    "runtimeRootNodeNames": [
      "RFIDReader"
    ],
    "transformTargets": [
      "RFIDReader"
    ],
    "runtimeTransformTargets": [
      "RFIDReader"
    ],
    "meshNames": [
      "Cord.040",
      "Cord.041",
      "Cord.042",
      "Cord.043",
      "Panel.071",
      "Panel.072",
      "Panel.073",
      "Panel.074",
      "Panel.075",
      "Panel.076",
      "Panel.077",
      "Panel.078",
      "Panel.079",
      "Panel.080"
    ],
    "runtimeMeshNames": [
      "Cord040",
      "Cord041",
      "Cord042",
      "Cord043",
      "Panel071",
      "Panel072",
      "Panel073",
      "Panel074",
      "Panel075",
      "Panel076",
      "Panel077",
      "Panel078",
      "Panel079",
      "Panel080"
    ],
    "meshCount": 14,
    "triangleCount": 2072,
    "materialAssignments": [
      {
        "name": "Cream",
        "sharedNodeUseCount": 6
      },
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "RFIDReader",
        "runtimeNodeName": "RFIDReader",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0.072
            ],
            [
              0,
              1,
              0,
              1.95
            ],
            [
              0,
              0,
              1,
              0.68
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0.072,
            1.95,
            0.68
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0.072
            ],
            [
              0,
              1,
              0,
              1.95
            ],
            [
              0,
              0,
              1,
              0.68
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0.072,
            1.95,
            0.68
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0.072,
          1.95,
          0.68
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.044,
        1.34,
        0.29
      ],
      "max": [
        0.1625,
        2.5599999,
        1.0699999
      ],
      "center": [
        0.10325000000000001,
        1.94999995,
        0.67999995
      ],
      "size": [
        0.11850000000000001,
        1.2199999000000001,
        0.7799999
      ]
    },
    "focusTarget": [
      0.10325000000000001,
      1.94999995,
      0.67999995
    ],
    "proposedExplodedOffset": [
      0.18,
      0,
      0.28
    ]
  },
  {
    "id": "arduino-uno",
    "nameEn": "Arduino Uno",
    "nameLo": "ແຜງ Arduino Uno",
    "descriptionEn": "The Arduino Uno meshes are grouped here. Its eight child Jumper meshes are mapped separately under jumper-wires.",
    "descriptionLo": "ເມຊ Arduino Uno ຖືກຈັດຢູ່ກຸ່ມນີ້. ເມຊ Jumper ລູກ 8 ອັນຖືກຈັດແຜນແຍກໃນ jumper-wires.",
    "category": "electronics",
    "rootNodeNames": [
      "ArduinoUno"
    ],
    "runtimeRootNodeNames": [
      "ArduinoUno"
    ],
    "transformTargets": [
      "Cord.053",
      "DC Jack",
      "Panel.089",
      "Panel.090",
      "Panel.091",
      "Panel.092",
      "Panel.093",
      "Panel.094",
      "Panel.095",
      "Panel.096",
      "Panel.097",
      "Panel.098",
      "Panel.099",
      "Panel.100",
      "Panel.101",
      "Panel.102",
      "Panel.103",
      "Panel.104",
      "Panel.105",
      "Panel.106",
      "Panel.107",
      "Panel.108",
      "Panel.109",
      "Panel.110",
      "Panel.111",
      "Panel.112",
      "Panel.113",
      "Panel.114",
      "Panel.115",
      "Panel.116",
      "Panel.117",
      "Uno PCB",
      "USB-B down"
    ],
    "runtimeTransformTargets": [
      "Cord053",
      "DC_Jack",
      "Panel089",
      "Panel090",
      "Panel091",
      "Panel092",
      "Panel093",
      "Panel094",
      "Panel095",
      "Panel096",
      "Panel097",
      "Panel098",
      "Panel099",
      "Panel100",
      "Panel101",
      "Panel102",
      "Panel103",
      "Panel104",
      "Panel105",
      "Panel106",
      "Panel107",
      "Panel108",
      "Panel109",
      "Panel110",
      "Panel111",
      "Panel112",
      "Panel113",
      "Panel114",
      "Panel115",
      "Panel116",
      "Panel117",
      "Uno_PCB",
      "USB-B_down"
    ],
    "meshNames": [
      "Cord.053",
      "DC Jack",
      "Panel.089",
      "Panel.090",
      "Panel.091",
      "Panel.092",
      "Panel.093",
      "Panel.094",
      "Panel.095",
      "Panel.096",
      "Panel.097",
      "Panel.098",
      "Panel.099",
      "Panel.100",
      "Panel.101",
      "Panel.102",
      "Panel.103",
      "Panel.104",
      "Panel.105",
      "Panel.106",
      "Panel.107",
      "Panel.108",
      "Panel.109",
      "Panel.110",
      "Panel.111",
      "Panel.112",
      "Panel.113",
      "Panel.114",
      "Panel.115",
      "Panel.116",
      "Panel.117",
      "Uno PCB",
      "USB-B down"
    ],
    "runtimeMeshNames": [
      "Cord053",
      "DC_Jack",
      "Panel089",
      "Panel090",
      "Panel091",
      "Panel092",
      "Panel093",
      "Panel094",
      "Panel095",
      "Panel096",
      "Panel097",
      "Panel098",
      "Panel099",
      "Panel100",
      "Panel101",
      "Panel102",
      "Panel103",
      "Panel104",
      "Panel105",
      "Panel106",
      "Panel107",
      "Panel108",
      "Panel109",
      "Panel110",
      "Panel111",
      "Panel112",
      "Panel113",
      "Panel114",
      "Panel115",
      "Panel116",
      "Panel117",
      "Uno_PCB",
      "USB-B_down"
    ],
    "meshCount": 33,
    "triangleCount": 5852,
    "materialAssignments": [
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      },
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Cord.053",
        "runtimeNodeName": "Cord053",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "DC Jack",
        "runtimeNodeName": "DC_Jack",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Panel.089",
        "runtimeNodeName": "Panel089",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.166
            ],
            [
              0,
              1,
              0,
              2.46
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.166,
            2.46,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.166
            ],
            [
              0,
              1,
              0,
              2.46
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.166,
            2.46,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.166,
          2.46,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.090",
        "runtimeNodeName": "Panel090",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              1.97
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            1.97,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              1.97
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            1.97,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          1.97,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.091",
        "runtimeNodeName": "Panel091",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.0599999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.0599999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.0599999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.0599999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.0599999,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.092",
        "runtimeNodeName": "Panel092",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.1500001
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.1500001,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.1500001
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.1500001,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.1500001,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.093",
        "runtimeNodeName": "Panel093",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.24
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.24,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.24
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.24,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.24,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.094",
        "runtimeNodeName": "Panel094",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.3299999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.3299999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.3299999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.3299999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.3299999,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.095",
        "runtimeNodeName": "Panel095",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.4200001
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.4200001,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.4200001
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.4200001,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.4200001,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.096",
        "runtimeNodeName": "Panel096",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.51
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.51,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.51
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.51,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.51,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.097",
        "runtimeNodeName": "Panel097",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.5999999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.5999999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.5999999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.5999999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.5999999,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.098",
        "runtimeNodeName": "Panel098",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.6900001
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.6900001,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.6900001
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.6900001,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.6900001,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.099",
        "runtimeNodeName": "Panel099",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.78
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.78,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.78
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.78,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.78,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.100",
        "runtimeNodeName": "Panel100",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.8699999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.8699999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.8699999
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.8699999,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.8699999,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.101",
        "runtimeNodeName": "Panel101",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.96
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.96,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.96
            ],
            [
              0,
              0,
              1,
              0.39
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.96,
            0.39
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.96,
          0.39
        ]
      },
      {
        "glbNodeName": "Panel.102",
        "runtimeNodeName": "Panel102",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.166
            ],
            [
              0,
              1,
              0,
              2.46
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.166,
            2.46,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.166
            ],
            [
              0,
              1,
              0,
              2.46
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.166,
            2.46,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.166,
          2.46,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.103",
        "runtimeNodeName": "Panel103",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              1.97
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            1.97,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              1.97
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            1.97,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          1.97,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.104",
        "runtimeNodeName": "Panel104",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.0599999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.0599999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.0599999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.0599999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.0599999,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.105",
        "runtimeNodeName": "Panel105",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.1500001
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.1500001,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.1500001
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.1500001,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.1500001,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.106",
        "runtimeNodeName": "Panel106",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.24
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.24,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.24
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.24,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.24,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.107",
        "runtimeNodeName": "Panel107",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.3299999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.3299999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.3299999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.3299999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.3299999,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.108",
        "runtimeNodeName": "Panel108",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.4200001
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.4200001,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.4200001
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.4200001,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.4200001,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.109",
        "runtimeNodeName": "Panel109",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.51
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.51,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.51
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.51,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.51,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.110",
        "runtimeNodeName": "Panel110",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.5999999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.5999999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.5999999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.5999999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.5999999,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.111",
        "runtimeNodeName": "Panel111",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.6900001
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.6900001,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.6900001
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.6900001,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.6900001,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.112",
        "runtimeNodeName": "Panel112",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.78
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.78,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.78
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.78,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.78,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.113",
        "runtimeNodeName": "Panel113",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.8699999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.8699999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.8699999
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.8699999,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.8699999,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.114",
        "runtimeNodeName": "Panel114",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.96
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.96,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.238
            ],
            [
              0,
              1,
              0,
              2.96
            ],
            [
              0,
              0,
              1,
              -0.475
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.238,
            2.96,
            -0.475
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.238,
          2.96,
          -0.475
        ]
      },
      {
        "glbNodeName": "Panel.115",
        "runtimeNodeName": "Panel115",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.187
            ],
            [
              0,
              1,
              0,
              1.55
            ],
            [
              0,
              0,
              1,
              -0.33
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.187,
            1.55,
            -0.33
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.187
            ],
            [
              0,
              1,
              0,
              1.55
            ],
            [
              0,
              0,
              1,
              -0.33
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.187,
            1.55,
            -0.33
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.187,
          1.55,
          -0.33
        ]
      },
      {
        "glbNodeName": "Panel.116",
        "runtimeNodeName": "Panel116",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.156
            ],
            [
              0,
              1,
              0,
              2.46
            ],
            [
              0,
              0,
              1,
              -0.03
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.156,
            2.46,
            -0.03
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.156
            ],
            [
              0,
              1,
              0,
              2.46
            ],
            [
              0,
              0,
              1,
              -0.03
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.156,
            2.46,
            -0.03
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.156,
          2.46,
          -0.03
        ]
      },
      {
        "glbNodeName": "Panel.117",
        "runtimeNodeName": "Panel117",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -1.37
            ],
            [
              0,
              1,
              0,
              2.8699999
            ],
            [
              0,
              0,
              1,
              1.1900001
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -1.37,
            2.8699999,
            1.1900001
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -1.37
            ],
            [
              0,
              1,
              0,
              2.8699999
            ],
            [
              0,
              0,
              1,
              1.1900001
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -1.37,
            2.8699999,
            1.1900001
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -1.37,
          2.8699999,
          1.1900001
        ]
      },
      {
        "glbNodeName": "Uno PCB",
        "runtimeNodeName": "Uno_PCB",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.083
            ],
            [
              0,
              1,
              0,
              2.3399999
            ],
            [
              0,
              0,
              1,
              -0.036
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.083,
            2.3399999,
            -0.036
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.083
            ],
            [
              0,
              1,
              0,
              2.3399999
            ],
            [
              0,
              0,
              1,
              -0.036
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.083,
            2.3399999,
            -0.036
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.083,
          2.3399999,
          -0.036
        ]
      },
      {
        "glbNodeName": "USB-B down",
        "runtimeNodeName": "USB-B_down",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.187
            ],
            [
              0,
              1,
              0,
              1.716
            ],
            [
              0,
              0,
              1,
              -0.33
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.187,
            1.716,
            -0.33
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -0.187
            ],
            [
              0,
              1,
              0,
              1.716
            ],
            [
              0,
              0,
              1,
              -0.33
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -0.187,
            1.716,
            -0.33
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -0.187,
          1.716,
          -0.33
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -1.9449999,
        1.536,
        -0.566
      ],
      "max": [
        -0.0555,
        3.0799999,
        1.2190001
      ],
      "center": [
        -1.00024995,
        2.30799995,
        0.32650005
      ],
      "size": [
        1.8894999,
        1.5439998999999998,
        1.7850001
      ]
    },
    "focusTarget": [
      -1.00024995,
      2.30799995,
      0.32650005
    ],
    "proposedExplodedOffset": [
      -0.32,
      0.18,
      0.18
    ],
    "mappingNotes": [
      "Eight child Jumper meshes are assigned to jumper-wires."
    ]
  },
  {
    "id": "servo-motor",
    "nameEn": "Servo motor",
    "nameLo": "ມໍເຕີ Servo",
    "descriptionEn": "The modeled servo assembly is near the door. Door movement is driven by the local simulation.",
    "descriptionLo": "ຊຸດ Servo ທີ່ຈຳລອງໄວ້ຢູ່ໃກ້ປະຕູ. ການເຄື່ອນຂອງປະຕູແມ່ນຈຳລອງໃນເວັບ.",
    "category": "electronics",
    "rootNodeNames": [
      "Servo"
    ],
    "runtimeRootNodeNames": [
      "Servo"
    ],
    "transformTargets": [
      "Servo"
    ],
    "runtimeTransformTargets": [
      "Servo"
    ],
    "meshNames": [
      "Detail.075",
      "Detail.076",
      "Detail.077",
      "Detail.078",
      "Detail.079",
      "Detail.080",
      "Panel.085",
      "Panel.086",
      "Panel.087",
      "Panel.088"
    ],
    "runtimeMeshNames": [
      "Detail075",
      "Detail076",
      "Detail077",
      "Detail078",
      "Detail079",
      "Detail080",
      "Panel085",
      "Panel086",
      "Panel087",
      "Panel088"
    ],
    "meshCount": 10,
    "triangleCount": 2480,
    "materialAssignments": [
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "Smoked",
        "sharedNodeUseCount": 1
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Servo",
        "runtimeNodeName": "Servo",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.01,
        2.6399999,
        -1.0585001
      ],
      "max": [
        0.93,
        3,
        -0.6515
      ],
      "center": [
        0.47000000000000003,
        2.8199999499999997,
        -0.85500005
      ],
      "size": [
        0.92,
        0.36000010000000016,
        0.4070001000000001
      ]
    },
    "focusTarget": [
      0.47000000000000003,
      2.8199999499999997,
      -0.85500005
    ],
    "proposedExplodedOffset": [
      0.4,
      0.2,
      -0.18
    ]
  },
  {
    "id": "green-led",
    "nameEn": "Green LED assembly",
    "nameLo": "ຊຸດ LED ສີຂຽວ",
    "descriptionEn": "The assembly includes the green emitter, leads and heat-shrink meshes. Its resistor is mapped separately.",
    "descriptionLo": "ຊຸດນີ້ມີຫຼອດ LED ສີຂຽວ, ຂາສາຍ ແລະ ເມຊທໍ່ຫົດ. ຕົວຕ້ານທານຖືກຈັດແຜນແຍກ.",
    "category": "electronics",
    "rootNodeNames": [
      "GreenLED"
    ],
    "runtimeRootNodeNames": [
      "GreenLED"
    ],
    "transformTargets": [
      "Cord.047",
      "Cord.048",
      "Cord.049",
      "Detail.073",
      "Heatshrink",
      "Heatshrink.001",
      "Leg",
      "Leg.001"
    ],
    "runtimeTransformTargets": [
      "Cord047",
      "Cord048",
      "Cord049",
      "Detail073",
      "Heatshrink",
      "Heatshrink001",
      "Leg",
      "Leg001"
    ],
    "meshNames": [
      "Cord.047",
      "Cord.048",
      "Cord.049",
      "Detail.073",
      "Heatshrink",
      "Heatshrink.001",
      "Leg",
      "Leg.001"
    ],
    "runtimeMeshNames": [
      "Cord047",
      "Cord048",
      "Cord049",
      "Detail073",
      "Heatshrink",
      "Heatshrink001",
      "Leg",
      "Leg001"
    ],
    "meshCount": 8,
    "triangleCount": 396,
    "materialAssignments": [
      {
        "name": "Cocoa",
        "sharedNodeUseCount": 14
      },
      {
        "name": "Pine",
        "sharedNodeUseCount": 10
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Cord.047",
        "runtimeNodeName": "Cord047",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Cord.048",
        "runtimeNodeName": "Cord048",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Cord.049",
        "runtimeNodeName": "Cord049",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Detail.073",
        "runtimeNodeName": "Detail073",
        "localTransform": {
          "matrix": [
            [
              0.082,
              0,
              0,
              1.17
            ],
            [
              0,
              0.082,
              0,
              2.9200001
            ],
            [
              0,
              0,
              0.101,
              -0.53
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            1.17,
            2.9200001,
            -0.53
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            0.082,
            0.082,
            0.101
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              0.082,
              0,
              0,
              1.17
            ],
            [
              0,
              0.082,
              0,
              2.9200001
            ],
            [
              0,
              0,
              0.101,
              -0.53
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            1.17,
            2.9200001,
            -0.53
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            0.082,
            0.082,
            0.101
          ]
        },
        "pivotWorld": [
          1.17,
          2.9200001,
          -0.53
        ]
      },
      {
        "glbNodeName": "Heatshrink",
        "runtimeNodeName": "Heatshrink",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Heatshrink.001",
        "runtimeNodeName": "Heatshrink001",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Leg",
        "runtimeNodeName": "Leg",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Leg.001",
        "runtimeNodeName": "Leg001",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.8776451,
        2.5984921,
        -1.057533
      ],
      "max": [
        1.252,
        3.0020001,
        -0.429
      ],
      "center": [
        1.06482255,
        2.8002461,
        -0.7432665
      ],
      "size": [
        0.37435490000000005,
        0.403508,
        0.628533
      ]
    },
    "focusTarget": [
      1.06482255,
      2.8002461,
      -0.7432665
    ],
    "proposedExplodedOffset": [
      -0.18,
      0.25,
      -0.1
    ],
    "mappingNotes": [
      "The resistor child is assigned to resistors."
    ]
  },
  {
    "id": "red-led",
    "nameEn": "Red LED assembly",
    "nameLo": "ຊຸດ LED ສີແດງ",
    "descriptionEn": "The assembly includes the red emitter, leads and heat-shrink meshes. Its resistor is mapped separately.",
    "descriptionLo": "ຊຸດນີ້ມີຫຼອດ LED ສີແດງ, ຂາສາຍ ແລະ ເມຊທໍ່ຫົດ. ຕົວຕ້ານທານຖືກຈັດແຜນແຍກ.",
    "category": "electronics",
    "rootNodeNames": [
      "RedLED"
    ],
    "runtimeRootNodeNames": [
      "RedLED"
    ],
    "transformTargets": [
      "Cord.050",
      "Cord.051",
      "Cord.052",
      "Detail.074",
      "Heatshrink.002",
      "Heatshrink.003",
      "Leg.002",
      "Leg.003"
    ],
    "runtimeTransformTargets": [
      "Cord050",
      "Cord051",
      "Cord052",
      "Detail074",
      "Heatshrink002",
      "Heatshrink003",
      "Leg002",
      "Leg003"
    ],
    "meshNames": [
      "Cord.050",
      "Cord.051",
      "Cord.052",
      "Detail.074",
      "Heatshrink.002",
      "Heatshrink.003",
      "Leg.002",
      "Leg.003"
    ],
    "runtimeMeshNames": [
      "Cord050",
      "Cord051",
      "Cord052",
      "Detail074",
      "Heatshrink002",
      "Heatshrink003",
      "Leg002",
      "Leg003"
    ],
    "meshCount": 8,
    "triangleCount": 396,
    "materialAssignments": [
      {
        "name": "Cocoa",
        "sharedNodeUseCount": 14
      },
      {
        "name": "LitRed",
        "sharedNodeUseCount": 1
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Cord.050",
        "runtimeNodeName": "Cord050",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Cord.051",
        "runtimeNodeName": "Cord051",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Cord.052",
        "runtimeNodeName": "Cord052",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Detail.074",
        "runtimeNodeName": "Detail074",
        "localTransform": {
          "matrix": [
            [
              0.082,
              0,
              0,
              1.85
            ],
            [
              0,
              0.082,
              0,
              2.9200001
            ],
            [
              0,
              0,
              0.101,
              -0.53
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            1.85,
            2.9200001,
            -0.53
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            0.082,
            0.082,
            0.101
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              0.082,
              0,
              0,
              1.85
            ],
            [
              0,
              0.082,
              0,
              2.9200001
            ],
            [
              0,
              0,
              0.101,
              -0.53
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            1.85,
            2.9200001,
            -0.53
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            0.082,
            0.082,
            0.101
          ]
        },
        "pivotWorld": [
          1.85,
          2.9200001,
          -0.53
        ]
      },
      {
        "glbNodeName": "Heatshrink.002",
        "runtimeNodeName": "Heatshrink002",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Heatshrink.003",
        "runtimeNodeName": "Heatshrink003",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Leg.002",
        "runtimeNodeName": "Leg002",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Leg.003",
        "runtimeNodeName": "Leg003",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        1.5576452,
        2.5984921,
        -1.057533
      ],
      "max": [
        1.932,
        3.0020001,
        -0.429
      ],
      "center": [
        1.7448226,
        2.8002461,
        -0.7432665
      ],
      "size": [
        0.3743547999999999,
        0.403508,
        0.628533
      ]
    },
    "focusTarget": [
      1.7448226,
      2.8002461,
      -0.7432665
    ],
    "proposedExplodedOffset": [
      0.18,
      0.25,
      -0.1
    ],
    "mappingNotes": [
      "The resistor child is assigned to resistors."
    ]
  },
  {
    "id": "resistors",
    "nameEn": "LED resistors",
    "nameLo": "ຕົວຕ້ານທານ LED",
    "descriptionEn": "These are the two resistor meshes nested under the GreenLED and RedLED parents.",
    "descriptionLo": "ນີ້ແມ່ນເມຊຕົວຕ້ານທານ 2 ອັນທີ່ຢູ່ໃຕ້ກຸ່ມ GreenLED ແລະ RedLED.",
    "category": "electronics",
    "rootNodeNames": [
      "GreenLED",
      "RedLED"
    ],
    "runtimeRootNodeNames": [
      "GreenLED",
      "RedLED"
    ],
    "transformTargets": [
      "Resistor",
      "Resistor.001"
    ],
    "runtimeTransformTargets": [
      "Resistor",
      "Resistor001"
    ],
    "meshNames": [
      "Resistor",
      "Resistor.001"
    ],
    "runtimeMeshNames": [
      "Resistor",
      "Resistor001"
    ],
    "meshCount": 2,
    "triangleCount": 24,
    "materialAssignments": [
      {
        "name": "Resistor",
        "sharedNodeUseCount": 1
      },
      {
        "name": "Resistor.001",
        "sharedNodeUseCount": 1
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Resistor",
        "runtimeNodeName": "Resistor",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Resistor.001",
        "runtimeNodeName": "Resistor001",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.9336839,
        2.5921783,
        -1.0751917
      ],
      "max": [
        1.786316,
        2.6878216,
        -0.9148082
      ],
      "center": [
        1.35999995,
        2.63999995,
        -0.99499995
      ],
      "size": [
        0.8526321,
        0.09564329999999988,
        0.1603835
      ]
    },
    "focusTarget": [
      1.35999995,
      2.63999995,
      -0.99499995
    ],
    "proposedExplodedOffset": [
      0,
      -0.16,
      0
    ],
    "mappingNotes": [
      "Resistor and Resistor.001 remain children of GreenLED and RedLED; preserve world transforms if detached."
    ]
  },
  {
    "id": "breadboard",
    "nameEn": "Breadboard",
    "nameLo": "Breadboard",
    "descriptionEn": "The breadboard assembly contains the board surface and 113 individual hole or contact meshes.",
    "descriptionLo": "ຊຸດ Breadboard ມີພື້ນແຜງ ແລະ ເມຊຮູຫຼືຈຸດສຳຜັດ 113 ອັນ.",
    "category": "electronics",
    "rootNodeNames": [
      "Breadboard"
    ],
    "runtimeRootNodeNames": [
      "Breadboard"
    ],
    "transformTargets": [
      "Breadboard"
    ],
    "runtimeTransformTargets": [
      "Breadboard"
    ],
    "meshNames": [
      "Panel.118",
      "Panel.119",
      "Panel.120",
      "Panel.121",
      "Panel.122",
      "Panel.123",
      "Panel.124",
      "Panel.125",
      "Panel.126",
      "Panel.127",
      "Panel.128",
      "Panel.129",
      "Panel.130",
      "Panel.131",
      "Panel.132",
      "Panel.133",
      "Panel.134",
      "Panel.135",
      "Panel.136",
      "Panel.137",
      "Panel.138",
      "Panel.139",
      "Panel.140",
      "Panel.141",
      "Panel.142",
      "Panel.143",
      "Panel.144",
      "Panel.145",
      "Panel.146",
      "Panel.147",
      "Panel.148",
      "Panel.149",
      "Panel.150",
      "Panel.151",
      "Panel.152",
      "Panel.153",
      "Panel.154",
      "Panel.155",
      "Panel.156",
      "Panel.157",
      "Panel.158",
      "Panel.159",
      "Panel.160",
      "Panel.161",
      "Panel.162",
      "Panel.163",
      "Panel.164",
      "Panel.165",
      "Panel.166",
      "Panel.167",
      "Panel.168",
      "Panel.169",
      "Panel.170",
      "Panel.171",
      "Panel.172",
      "Panel.173",
      "Panel.174",
      "Panel.175",
      "Panel.176",
      "Panel.177",
      "Panel.178",
      "Panel.179",
      "Panel.180",
      "Panel.181",
      "Panel.182",
      "Panel.183",
      "Panel.184",
      "Panel.185",
      "Panel.186",
      "Panel.187",
      "Panel.188",
      "Panel.189",
      "Panel.190",
      "Panel.191",
      "Panel.192",
      "Panel.193",
      "Panel.194",
      "Panel.195",
      "Panel.196",
      "Panel.197",
      "Panel.198",
      "Panel.199",
      "Panel.200",
      "Panel.201",
      "Panel.202",
      "Panel.203",
      "Panel.204",
      "Panel.205",
      "Panel.206",
      "Panel.207",
      "Panel.208",
      "Panel.209",
      "Panel.210",
      "Panel.211",
      "Panel.212",
      "Panel.213",
      "Panel.214",
      "Panel.215",
      "Panel.216",
      "Panel.217",
      "Panel.218",
      "Panel.219",
      "Panel.220",
      "Panel.221",
      "Panel.222",
      "Panel.223",
      "Panel.224",
      "Panel.225",
      "Panel.226",
      "Panel.227",
      "Panel.228",
      "Panel.229",
      "Panel.230",
      "Panel.231"
    ],
    "runtimeMeshNames": [
      "Panel118",
      "Panel119",
      "Panel120",
      "Panel121",
      "Panel122",
      "Panel123",
      "Panel124",
      "Panel125",
      "Panel126",
      "Panel127",
      "Panel128",
      "Panel129",
      "Panel130",
      "Panel131",
      "Panel132",
      "Panel133",
      "Panel134",
      "Panel135",
      "Panel136",
      "Panel137",
      "Panel138",
      "Panel139",
      "Panel140",
      "Panel141",
      "Panel142",
      "Panel143",
      "Panel144",
      "Panel145",
      "Panel146",
      "Panel147",
      "Panel148",
      "Panel149",
      "Panel150",
      "Panel151",
      "Panel152",
      "Panel153",
      "Panel154",
      "Panel155",
      "Panel156",
      "Panel157",
      "Panel158",
      "Panel159",
      "Panel160",
      "Panel161",
      "Panel162",
      "Panel163",
      "Panel164",
      "Panel165",
      "Panel166",
      "Panel167",
      "Panel168",
      "Panel169",
      "Panel170",
      "Panel171",
      "Panel172",
      "Panel173",
      "Panel174",
      "Panel175",
      "Panel176",
      "Panel177",
      "Panel178",
      "Panel179",
      "Panel180",
      "Panel181",
      "Panel182",
      "Panel183",
      "Panel184",
      "Panel185",
      "Panel186",
      "Panel187",
      "Panel188",
      "Panel189",
      "Panel190",
      "Panel191",
      "Panel192",
      "Panel193",
      "Panel194",
      "Panel195",
      "Panel196",
      "Panel197",
      "Panel198",
      "Panel199",
      "Panel200",
      "Panel201",
      "Panel202",
      "Panel203",
      "Panel204",
      "Panel205",
      "Panel206",
      "Panel207",
      "Panel208",
      "Panel209",
      "Panel210",
      "Panel211",
      "Panel212",
      "Panel213",
      "Panel214",
      "Panel215",
      "Panel216",
      "Panel217",
      "Panel218",
      "Panel219",
      "Panel220",
      "Panel221",
      "Panel222",
      "Panel223",
      "Panel224",
      "Panel225",
      "Panel226",
      "Panel227",
      "Panel228",
      "Panel229",
      "Panel230",
      "Panel231"
    ],
    "meshCount": 114,
    "triangleCount": 1544,
    "materialAssignments": [
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      },
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Scarlet",
        "sharedNodeUseCount": 17
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Breadboard",
        "runtimeNodeName": "Breadboard",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -2.915,
        1.0899999,
        -2.175
      ],
      "max": [
        -2.7049999,
        2.75,
        -0.9449999
      ],
      "center": [
        -2.80999995,
        1.91999995,
        -1.55999995
      ],
      "size": [
        0.21000010000000024,
        1.6600001,
        1.2300000999999998
      ]
    },
    "focusTarget": [
      -2.80999995,
      1.91999995,
      -1.55999995
    ],
    "proposedExplodedOffset": [
      -0.42,
      0,
      0
    ]
  },
  {
    "id": "battery-holder",
    "nameEn": "Battery holder and cells",
    "nameLo": "ຖານໃສ່ແບັດເຕີຣີ",
    "descriptionEn": "The holder group includes both modeled 18650 cells.",
    "descriptionLo": "ກຸ່ມຖານໃສ່ແບັດມີເມຊແບັດ 18650 ທີ່ຈຳລອງໄວ້ທັງສອງ.",
    "category": "power",
    "rootNodeNames": [
      "BatteryHolder"
    ],
    "runtimeRootNodeNames": [
      "BatteryHolder"
    ],
    "transformTargets": [
      "BatteryHolder"
    ],
    "runtimeTransformTargets": [
      "BatteryHolder"
    ],
    "meshNames": [
      "18650",
      "18650.001",
      "Detail.081",
      "Detail.082",
      "Detail.083",
      "Detail.084",
      "Panel.233",
      "Panel.234",
      "Panel.235"
    ],
    "runtimeMeshNames": [
      "18650",
      "18650001",
      "Detail081",
      "Detail082",
      "Detail083",
      "Detail084",
      "Panel233",
      "Panel234",
      "Panel235"
    ],
    "meshCount": 9,
    "triangleCount": 1740,
    "materialAssignments": [
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "BatteryHolder",
        "runtimeNodeName": "BatteryHolder",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -1.4219999,
        0.198,
        -2.5139999
      ],
      "max": [
        -0.252,
        0.728,
        -1.0615001
      ],
      "center": [
        -0.83699995,
        0.46299999999999997,
        -1.78775
      ],
      "size": [
        1.1699999,
        0.53,
        1.4524998
      ]
    },
    "focusTarget": [
      -0.83699995,
      0.46299999999999997,
      -1.78775
    ],
    "proposedExplodedOffset": [
      -0.25,
      -0.18,
      -0.28
    ]
  },
  {
    "id": "usb-c-charger",
    "nameEn": "USB-C charging module",
    "nameLo": "ໂມດູນສາກ USB-C",
    "descriptionEn": "The separate charging module is represented as geometry only; its electrical behavior is not simulated.",
    "descriptionLo": "ໂມດູນສາກແມ່ນແທນດ້ວຍເລຂາຄະນິດເທົ່ານັ້ນ; ບໍ່ໄດ້ຈຳລອງການເຮັດວຽກທາງໄຟຟ້າ.",
    "category": "power",
    "rootNodeNames": [
      "USB-C Charger"
    ],
    "runtimeRootNodeNames": [
      "USB-C_Charger"
    ],
    "transformTargets": [
      "USB-C Charger"
    ],
    "runtimeTransformTargets": [
      "USB-C_Charger"
    ],
    "meshNames": [
      "Detail.085",
      "Detail.086",
      "Detail.087",
      "Detail.088",
      "Panel.236",
      "Panel.237",
      "Panel.238",
      "Panel.239"
    ],
    "runtimeMeshNames": [
      "Detail085",
      "Detail086",
      "Detail087",
      "Detail088",
      "Panel236",
      "Panel237",
      "Panel238",
      "Panel239"
    ],
    "meshCount": 8,
    "triangleCount": 1904,
    "materialAssignments": [
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "USB-C Charger",
        "runtimeNodeName": "USB-C_Charger",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -0.0905,
        0.2265,
        -2.47
      ],
      "max": [
        0.4345,
        0.404,
        -1.7360001
      ],
      "center": [
        0.172,
        0.31525000000000003,
        -2.1030000500000003
      ],
      "size": [
        0.525,
        0.17750000000000002,
        0.7339999000000001
      ]
    },
    "focusTarget": [
      0.172,
      0.31525000000000003,
      -2.1030000500000003
    ],
    "proposedExplodedOffset": [
      0,
      -0.25,
      -0.35
    ]
  },
  {
    "id": "boost-converter",
    "nameEn": "DC-DC boost converter",
    "nameLo": "ວົງຈອນເພີ່ມແຮງດັນ DC-DC",
    "descriptionEn": "The GLB contains a separate modeled boost-converter assembly.",
    "descriptionLo": "GLB ມີຊຸດ boost converter ທີ່ຈຳລອງແຍກຕ່າງຫາກ.",
    "category": "power",
    "rootNodeNames": [
      "Boost"
    ],
    "runtimeRootNodeNames": [
      "Boost"
    ],
    "transformTargets": [
      "Boost"
    ],
    "runtimeTransformTargets": [
      "Boost"
    ],
    "meshNames": [
      "Detail.089",
      "Detail.090",
      "Detail.091",
      "Detail.092",
      "Detail.093",
      "Panel.240",
      "Panel.241",
      "Panel.242"
    ],
    "runtimeMeshNames": [
      "Detail089",
      "Detail090",
      "Detail091",
      "Detail092",
      "Detail093",
      "Panel240",
      "Panel241",
      "Panel242"
    ],
    "meshCount": 8,
    "triangleCount": 2004,
    "materialAssignments": [
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      },
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Sky",
        "sharedNodeUseCount": 2
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Boost",
        "runtimeNodeName": "Boost",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.7115,
        0.2265,
        -2.4260001
      ],
      "max": [
        1.2365,
        0.4955,
        -1.7360001
      ],
      "center": [
        0.974,
        0.361,
        -2.0810001
      ],
      "size": [
        0.5249999999999999,
        0.269,
        0.69
      ]
    },
    "focusTarget": [
      0.974,
      0.361,
      -2.0810001
    ],
    "proposedExplodedOffset": [
      0.32,
      -0.15,
      -0.35
    ]
  },
  {
    "id": "power-switch",
    "nameEn": "Power switch",
    "nameLo": "ສະວິດໄຟ",
    "descriptionEn": "The rocker switch is visible model geometry and does not control the simulated electronics.",
    "descriptionLo": "ສະວິດ rocker ເປັນຮູບຊົງໃນແບບຈຳລອງ ແລະ ບໍ່ໄດ້ຄວບຄຸມວົງຈອນຈຳລອງ.",
    "category": "power",
    "rootNodeNames": [
      "RockerSwitch"
    ],
    "runtimeRootNodeNames": [
      "RockerSwitch"
    ],
    "transformTargets": [
      "RockerSwitch"
    ],
    "runtimeTransformTargets": [
      "RockerSwitch"
    ],
    "meshNames": [
      "Panel.243",
      "Panel.244"
    ],
    "runtimeMeshNames": [
      "Panel243",
      "Panel244"
    ],
    "meshCount": 2,
    "triangleCount": 376,
    "materialAssignments": [
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "RockerSwitch",
        "runtimeNodeName": "RockerSwitch",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.9869999,
        0.227,
        -1.553
      ],
      "max": [
        1.3729999,
        0.5383478,
        -1.187
      ],
      "center": [
        1.1799998999999999,
        0.3826739,
        -1.37
      ],
      "size": [
        0.3859999999999999,
        0.31134780000000006,
        0.3659999999999999
      ]
    },
    "focusTarget": [
      1.1799998999999999,
      0.3826739,
      -1.37
    ],
    "proposedExplodedOffset": [
      0.45,
      -0.15,
      0
    ]
  },
  {
    "id": "jumper-wires",
    "nameEn": "Jumper wires and harness",
    "nameLo": "ສາຍ Jumper ແລະ ຊຸດສາຍໄຟ",
    "descriptionEn": "This mapping combines the 38-mesh Harness group with eight Jumper meshes under ArduinoUno. Keep connected endpoints grouped.",
    "descriptionLo": "ການຈັດແຜນນີ້ລວມກຸ່ມ Harness 38 ເມຊ ກັບເມຊ Jumper 8 ອັນໃຕ້ ArduinoUno. ຄວນຮັກສາປາຍສາຍທີ່ເຊື່ອມກັນໄວ້ເປັນກຸ່ມ.",
    "category": "wiring",
    "rootNodeNames": [
      "Harness",
      "ArduinoUno"
    ],
    "runtimeRootNodeNames": [
      "Harness",
      "ArduinoUno"
    ],
    "transformTargets": [
      "Harness",
      "Jumper",
      "Jumper.001",
      "Jumper.002",
      "Jumper.003",
      "Jumper.004",
      "Jumper.005",
      "Jumper.006",
      "Jumper.007"
    ],
    "runtimeTransformTargets": [
      "Harness",
      "Jumper",
      "Jumper001",
      "Jumper002",
      "Jumper003",
      "Jumper004",
      "Jumper005",
      "Jumper006",
      "Jumper007"
    ],
    "meshNames": [
      "Jumper",
      "Jumper.001",
      "Jumper.002",
      "Jumper.003",
      "Jumper.004",
      "Jumper.005",
      "Jumper.006",
      "Jumper.007",
      "Jumper.008",
      "Jumper.009",
      "Jumper.010",
      "Jumper.011",
      "Jumper.012",
      "Jumper.013",
      "Jumper.014",
      "Jumper.015",
      "Jumper.016",
      "Jumper.017",
      "Jumper.018",
      "Jumper.019",
      "Jumper.020",
      "Jumper.021",
      "Jumper.022",
      "Jumper.023",
      "Jumper.024",
      "Jumper.025",
      "Jumper.026",
      "Jumper.027",
      "Jumper.028",
      "Jumper.029",
      "Jumper.030",
      "Jumper.031",
      "Jumper.032",
      "Jumper.033",
      "Jumper.034",
      "Jumper.035",
      "Jumper.036",
      "Panel.245",
      "Panel.246",
      "Panel.247",
      "Panel.248",
      "Panel.249",
      "Panel.250",
      "Panel.251",
      "ShrinkTube",
      "ShrinkTube.001"
    ],
    "runtimeMeshNames": [
      "Jumper",
      "Jumper001",
      "Jumper002",
      "Jumper003",
      "Jumper004",
      "Jumper005",
      "Jumper006",
      "Jumper007",
      "Jumper008",
      "Jumper009",
      "Jumper010",
      "Jumper011",
      "Jumper012",
      "Jumper013",
      "Jumper014",
      "Jumper015",
      "Jumper016",
      "Jumper017",
      "Jumper018",
      "Jumper019",
      "Jumper020",
      "Jumper021",
      "Jumper022",
      "Jumper023",
      "Jumper024",
      "Jumper025",
      "Jumper026",
      "Jumper027",
      "Jumper028",
      "Jumper029",
      "Jumper030",
      "Jumper031",
      "Jumper032",
      "Jumper033",
      "Jumper034",
      "Jumper035",
      "Jumper036",
      "Panel245",
      "Panel246",
      "Panel247",
      "Panel248",
      "Panel249",
      "Panel250",
      "Panel251",
      "ShrinkTube",
      "ShrinkTube001"
    ],
    "meshCount": 46,
    "triangleCount": 9740,
    "materialAssignments": [
      {
        "name": "Scarlet",
        "sharedNodeUseCount": 17
      },
      {
        "name": "Pine",
        "sharedNodeUseCount": 10
      },
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      },
      {
        "name": "Violet",
        "sharedNodeUseCount": 3
      },
      {
        "name": "Sky",
        "sharedNodeUseCount": 2
      },
      {
        "name": "Cocoa",
        "sharedNodeUseCount": 14
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Harness",
        "runtimeNodeName": "Harness",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper",
        "runtimeNodeName": "Jumper",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.001",
        "runtimeNodeName": "Jumper001",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.002",
        "runtimeNodeName": "Jumper002",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.003",
        "runtimeNodeName": "Jumper003",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.004",
        "runtimeNodeName": "Jumper004",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.005",
        "runtimeNodeName": "Jumper005",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.006",
        "runtimeNodeName": "Jumper006",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      },
      {
        "glbNodeName": "Jumper.007",
        "runtimeNodeName": "Jumper007",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -2.7285864,
        0.2777127,
        -2.3552346
      ],
      "max": [
        1.6362544,
        3.305176,
        1.1747749
      ],
      "center": [
        -0.546166,
        1.79144435,
        -0.5902298500000001
      ],
      "size": [
        4.3648408000000005,
        3.0274633,
        3.5300095000000002
      ]
    },
    "focusTarget": [
      -0.546166,
      1.79144435,
      -0.5902298500000001
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0
    ],
    "mappingNotes": [
      "Includes all 38 Harness meshes and eight Jumper meshes under ArduinoUno.",
      "Keep connected wire endpoints grouped; do not separate individual bends."
    ]
  },
  {
    "id": "door-hinge",
    "nameEn": "Door and hinge",
    "nameLo": "ປະຕູ ແລະ ບານພັບ",
    "descriptionEn": "DoorPanel is a child of DoorPivot. Preserve the pivot group to keep the existing hinge animation valid.",
    "descriptionLo": "DoorPanel ເປັນໂນດລູກຂອງ DoorPivot. ຄວນຮັກສາກຸ່ມ pivot ໄວ້ເພື່ອໃຫ້ອະນິເມຊັນບານພັບເດີມເຮັດວຽກໄດ້.",
    "category": "structure",
    "rootNodeNames": [
      "DoorPivot"
    ],
    "runtimeRootNodeNames": [
      "DoorPivot"
    ],
    "transformTargets": [
      "DoorPivot"
    ],
    "runtimeTransformTargets": [
      "DoorPivot"
    ],
    "meshNames": [
      "DoorPanel"
    ],
    "runtimeMeshNames": [
      "DoorPanel"
    ],
    "meshCount": 1,
    "triangleCount": 188,
    "materialAssignments": [
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "DoorPivot",
        "runtimeNodeName": "DoorPivot",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0.745
            ],
            [
              0,
              1,
              0,
              0.13
            ],
            [
              0,
              0,
              1,
              -0.61
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0.745,
            0.13,
            -0.61
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0.745
            ],
            [
              0,
              1,
              0,
              0.13
            ],
            [
              0,
              0,
              1,
              -0.61
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0.745,
            0.13,
            -0.61
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0.745,
          0.13,
          -0.61
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0.745,
        0.13,
        -0.642
      ],
      "max": [
        2.2550001,
        2.6100001,
        -0.578
      ],
      "center": [
        1.5000000500000001,
        1.37000005,
        -0.61
      ],
      "size": [
        1.5100001,
        2.4800001000000003,
        0.06400000000000006
      ]
    },
    "focusTarget": [
      1.5000000500000001,
      1.37000005,
      -0.61
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.35
    ],
    "mappingNotes": [
      "DoorPanel is child of DoorPivot; keep the pivot group intact."
    ]
  },
  {
    "id": "guardhouse",
    "nameEn": "Guardhouse shell",
    "nameLo": "ໂຄງປ້ອມຍາມ",
    "descriptionEn": "This group contains the white shell panels. Entrance trim, Window and the decorative figure are separate groups.",
    "descriptionLo": "ກຸ່ມນີ້ມີແຜງໂຄງສີຂາວ. ຂອບທາງເຂົ້າ, Window ແລະ ຮູບຕົກແຕ່ງຢູ່ຄົນລະກຸ່ມ.",
    "category": "structure",
    "rootNodeNames": [
      "Shell"
    ],
    "runtimeRootNodeNames": [
      "Shell"
    ],
    "transformTargets": [
      "Shell"
    ],
    "runtimeTransformTargets": [
      "Shell"
    ],
    "meshNames": [
      "Panel.057",
      "Panel.058",
      "Panel.059",
      "Panel.060",
      "Panel.061",
      "Panel.062",
      "Panel.063",
      "Panel.064"
    ],
    "runtimeMeshNames": [
      "Panel057",
      "Panel058",
      "Panel059",
      "Panel060",
      "Panel061",
      "Panel062",
      "Panel063",
      "Panel064"
    ],
    "meshCount": 8,
    "triangleCount": 1504,
    "materialAssignments": [
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Shell",
        "runtimeNodeName": "Shell",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -3,
        0.02,
        -2.6500001
      ],
      "max": [
        3,
        3.1900001,
        1.3
      ],
      "center": [
        0,
        1.60500005,
        -0.6750000500000001
      ],
      "size": [
        6,
        3.1700000999999998,
        3.9500001000000005
      ]
    },
    "focusTarget": [
      0,
      1.60500005,
      -0.6750000500000001
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.6
    ]
  },
  {
    "id": "entrance-trim",
    "nameEn": "Entrance trim",
    "nameLo": "ຂອບທາງເຂົ້າ",
    "descriptionEn": "This is the entrance surround and trim, separate from the hinged DoorPanel.",
    "descriptionLo": "ນີ້ແມ່ນກອບທາງເຂົ້າແລະສ່ວນຕົກແຕ່ງ ແຍກຈາກ DoorPanel ທີ່ເປີດປິດໄດ້.",
    "category": "structure",
    "rootNodeNames": [
      "Entrance"
    ],
    "runtimeRootNodeNames": [
      "Entrance"
    ],
    "transformTargets": [
      "Entrance"
    ],
    "runtimeTransformTargets": [
      "Entrance"
    ],
    "meshNames": [
      "Cord.044",
      "Cord.045",
      "Cord.046",
      "Detail.072",
      "Panel.081",
      "Panel.082",
      "Panel.083",
      "Panel.084"
    ],
    "runtimeMeshNames": [
      "Cord044",
      "Cord045",
      "Cord046",
      "Detail072",
      "Panel081",
      "Panel082",
      "Panel083",
      "Panel084"
    ],
    "meshCount": 8,
    "triangleCount": 1436,
    "materialAssignments": [
      {
        "name": "Scarlet",
        "sharedNodeUseCount": 17
      },
      {
        "name": "Cream",
        "sharedNodeUseCount": 6
      },
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      },
      {
        "name": "Pine",
        "sharedNodeUseCount": 10
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Entrance",
        "runtimeNodeName": "Entrance",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        0,
        0.045,
        -0.645
      ],
      "max": [
        3,
        3.1900001,
        1.3299999
      ],
      "center": [
        1.5,
        1.6175000499999999,
        0.34249995
      ],
      "size": [
        3,
        3.1450001,
        1.9749999
      ]
    },
    "focusTarget": [
      1.5,
      1.6175000499999999,
      0.34249995
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.2
    ]
  },
  {
    "id": "window",
    "nameEn": "Window",
    "nameLo": "ປ່ອງຢ້ຽມ",
    "descriptionEn": "The GLB groups the window frame and decorative yarn details under Window.",
    "descriptionLo": "GLB ຈັດກອບປ່ອງຢ້ຽມ ແລະ ລາຍເຊືອກຕົກແຕ່ງໄວ້ໃນກຸ່ມ Window.",
    "category": "structure",
    "rootNodeNames": [
      "Window"
    ],
    "runtimeRootNodeNames": [
      "Window"
    ],
    "transformTargets": [
      "Window"
    ],
    "runtimeTransformTargets": [
      "Window"
    ],
    "meshNames": [
      "Cord.034",
      "Cord.035",
      "Detail.049",
      "Detail.050",
      "Detail.051",
      "Detail.052",
      "Detail.053",
      "Detail.054",
      "Detail.055",
      "Detail.056",
      "Panel.065",
      "Panel.066",
      "Panel.067"
    ],
    "runtimeMeshNames": [
      "Cord034",
      "Cord035",
      "Detail049",
      "Detail050",
      "Detail051",
      "Detail052",
      "Detail053",
      "Detail054",
      "Detail055",
      "Detail056",
      "Panel065",
      "Panel066",
      "Panel067"
    ],
    "meshCount": 13,
    "triangleCount": 3228,
    "materialAssignments": [
      {
        "name": "Pine",
        "sharedNodeUseCount": 10
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      },
      {
        "name": "Acrylic",
        "sharedNodeUseCount": 1
      },
      {
        "name": "Scarlet",
        "sharedNodeUseCount": 17
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Window",
        "runtimeNodeName": "Window",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -2.8500624,
        0.2010247,
        1.2464999
      ],
      "max": [
        -0.1499379,
        2.0599999,
        1.4349999
      ],
      "center": [
        -1.50000015,
        1.1305123000000001,
        1.3407499
      ],
      "size": [
        2.7001245000000003,
        1.8589752000000002,
        0.1884999999999999
      ]
    },
    "focusTarget": [
      -1.50000015,
      1.1305123000000001,
      1.3407499
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.4
    ]
  },
  {
    "id": "decorative-figure",
    "nameEn": "Decorative figure (GLB: Reindeer)",
    "nameLo": "ຮູບຕົກແຕ່ງ (GLB: Reindeer)",
    "descriptionEn": "The actual GLB node is named Reindeer and appears to be a small figurine. The GLB does not identify a teddy bear.",
    "descriptionLo": "ໂນດໃນ GLB ຊື່ Reindeer ແລະ ເບິ່ງຄືຮູບຕົກແຕ່ງນ້ອຍ. GLB ບໍ່ໄດ້ລະບຸວ່າເປັນຕຸກກະຕາໝີ.",
    "category": "decor",
    "rootNodeNames": [
      "Reindeer"
    ],
    "runtimeRootNodeNames": [
      "Reindeer"
    ],
    "transformTargets": [
      "Reindeer"
    ],
    "runtimeTransformTargets": [
      "Reindeer"
    ],
    "meshNames": [
      "Cord.036",
      "Cord.037",
      "Cord.038",
      "Cord.039",
      "Detail.057",
      "Detail.058",
      "Detail.059",
      "Detail.060",
      "Detail.061",
      "Detail.062",
      "Detail.063",
      "Detail.064",
      "Detail.065",
      "Detail.066",
      "Detail.067",
      "Panel.068"
    ],
    "runtimeMeshNames": [
      "Cord036",
      "Cord037",
      "Cord038",
      "Cord039",
      "Detail057",
      "Detail058",
      "Detail059",
      "Detail060",
      "Detail061",
      "Detail062",
      "Detail063",
      "Detail064",
      "Detail065",
      "Detail066",
      "Detail067",
      "Panel068"
    ],
    "meshCount": 16,
    "triangleCount": 3428,
    "materialAssignments": [
      {
        "name": "Cocoa",
        "sharedNodeUseCount": 14
      },
      {
        "name": "Fawn",
        "sharedNodeUseCount": 4
      },
      {
        "name": "Ink",
        "sharedNodeUseCount": 154
      },
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      },
      {
        "name": "Cream",
        "sharedNodeUseCount": 6
      },
      {
        "name": "Scarlet",
        "sharedNodeUseCount": 17
      },
      {
        "name": "Gold",
        "sharedNodeUseCount": 48
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Reindeer",
        "runtimeNodeName": "Reindeer",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -1.5
            ],
            [
              0,
              1,
              0,
              1.23
            ],
            [
              0,
              0,
              1,
              0.82
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -1.5,
            1.23,
            0.82
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              -1.5
            ],
            [
              0,
              1,
              0,
              1.23
            ],
            [
              0,
              0,
              1,
              0.82
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            -1.5,
            1.23,
            0.82
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          -1.5,
          1.23,
          0.82
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -2.268393,
        0.15,
        0.43
      ],
      "max": [
        -0.731607,
        2.0540185,
        1.3239999
      ],
      "center": [
        -1.5,
        1.10200925,
        0.87699995
      ],
      "size": [
        1.5367860000000002,
        1.9040185000000003,
        0.8939999000000001
      ]
    },
    "focusTarget": [
      -1.5,
      1.10200925,
      0.87699995
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.28
    ],
    "mappingNotes": [
      "Exact GLB group name is Reindeer; there is no TeddyBear node."
    ]
  },
  {
    "id": "grass-base",
    "nameEn": "Grass base",
    "nameLo": "ຖານຫຍ້າ",
    "descriptionEn": "The GrassBase group includes the base panels and turf surface.",
    "descriptionLo": "ກຸ່ມ GrassBase ປະກອບມີແຜງຖານ ແລະ ພື້ນຜິວຫຍ້າ.",
    "category": "environment",
    "rootNodeNames": [
      "GrassBase"
    ],
    "runtimeRootNodeNames": [
      "GrassBase"
    ],
    "transformTargets": [
      "GrassBase"
    ],
    "runtimeTransformTargets": [
      "GrassBase"
    ],
    "meshNames": [
      "Panel",
      "Panel.001",
      "Turf"
    ],
    "runtimeMeshNames": [
      "Panel",
      "Panel001",
      "Turf"
    ],
    "meshCount": 3,
    "triangleCount": 2710,
    "materialAssignments": [
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      },
      {
        "name": "Lawn",
        "sharedNodeUseCount": 11
      },
      {
        "name": "Leaf",
        "sharedNodeUseCount": 27
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "GrassBase",
        "runtimeNodeName": "GrassBase",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -4.3000002,
        -0.31,
        -3.5
      ],
      "max": [
        4.3000002,
        0.0849408,
        3.5
      ],
      "center": [
        0,
        -0.11252960000000001,
        0
      ],
      "size": [
        8.6000004,
        0.3949408,
        7
      ]
    },
    "focusTarget": [
      0,
      -0.11252960000000001,
      0
    ],
    "proposedExplodedOffset": [
      0,
      -0.2,
      0
    ]
  },
  {
    "id": "fence",
    "nameEn": "Wooden fence",
    "nameLo": "ຮົ້ວໄມ້",
    "descriptionEn": "The Fence group contains 100 mesh nodes that share the Birch material.",
    "descriptionLo": "ກຸ່ມ Fence ມີເມຊ 100 ອັນທີ່ໃຊ້ວັດສະດຸ Birch ຮ່ວມກັນ.",
    "category": "environment",
    "rootNodeNames": [
      "Fence"
    ],
    "runtimeRootNodeNames": [
      "Fence"
    ],
    "transformTargets": [
      "Fence"
    ],
    "runtimeTransformTargets": [
      "Fence"
    ],
    "meshNames": [
      "Detail",
      "Detail.001",
      "Detail.002",
      "Detail.003",
      "Detail.004",
      "Detail.005",
      "Detail.006",
      "Detail.007",
      "Detail.008",
      "Detail.009",
      "Detail.010",
      "Detail.011",
      "Detail.012",
      "Detail.013",
      "Detail.014",
      "Detail.015",
      "Detail.016",
      "Detail.017",
      "Detail.018",
      "Detail.019",
      "Detail.020",
      "Detail.021",
      "Detail.022",
      "Detail.023",
      "Detail.024",
      "Detail.025",
      "Detail.026",
      "Detail.027",
      "Detail.028",
      "Detail.029",
      "Detail.030",
      "Detail.031",
      "Detail.032",
      "Detail.033",
      "Detail.034",
      "Detail.035",
      "Detail.036",
      "Detail.037",
      "Detail.038",
      "Detail.039",
      "Detail.040",
      "Detail.041",
      "Detail.042",
      "Detail.043",
      "Detail.044",
      "Detail.045",
      "Detail.046",
      "Panel.002",
      "Panel.003",
      "Panel.004",
      "Panel.005",
      "Panel.006",
      "Panel.007",
      "Panel.008",
      "Panel.009",
      "Panel.010",
      "Panel.011",
      "Panel.012",
      "Panel.013",
      "Panel.014",
      "Panel.015",
      "Panel.016",
      "Panel.017",
      "Panel.018",
      "Panel.019",
      "Panel.020",
      "Panel.021",
      "Panel.022",
      "Panel.023",
      "Panel.024",
      "Panel.025",
      "Panel.026",
      "Panel.027",
      "Panel.028",
      "Panel.029",
      "Panel.030",
      "Panel.031",
      "Panel.032",
      "Panel.033",
      "Panel.034",
      "Panel.035",
      "Panel.036",
      "Panel.037",
      "Panel.038",
      "Panel.039",
      "Panel.040",
      "Panel.041",
      "Panel.042",
      "Panel.043",
      "Panel.044",
      "Panel.045",
      "Panel.046",
      "Panel.047",
      "Panel.048",
      "Panel.049",
      "Panel.050",
      "Panel.051",
      "Panel.052",
      "Panel.053",
      "Panel.054"
    ],
    "runtimeMeshNames": [
      "Detail",
      "Detail001",
      "Detail002",
      "Detail003",
      "Detail004",
      "Detail005",
      "Detail006",
      "Detail007",
      "Detail008",
      "Detail009",
      "Detail010",
      "Detail011",
      "Detail012",
      "Detail013",
      "Detail014",
      "Detail015",
      "Detail016",
      "Detail017",
      "Detail018",
      "Detail019",
      "Detail020",
      "Detail021",
      "Detail022",
      "Detail023",
      "Detail024",
      "Detail025",
      "Detail026",
      "Detail027",
      "Detail028",
      "Detail029",
      "Detail030",
      "Detail031",
      "Detail032",
      "Detail033",
      "Detail034",
      "Detail035",
      "Detail036",
      "Detail037",
      "Detail038",
      "Detail039",
      "Detail040",
      "Detail041",
      "Detail042",
      "Detail043",
      "Detail044",
      "Detail045",
      "Detail046",
      "Panel002",
      "Panel003",
      "Panel004",
      "Panel005",
      "Panel006",
      "Panel007",
      "Panel008",
      "Panel009",
      "Panel010",
      "Panel011",
      "Panel012",
      "Panel013",
      "Panel014",
      "Panel015",
      "Panel016",
      "Panel017",
      "Panel018",
      "Panel019",
      "Panel020",
      "Panel021",
      "Panel022",
      "Panel023",
      "Panel024",
      "Panel025",
      "Panel026",
      "Panel027",
      "Panel028",
      "Panel029",
      "Panel030",
      "Panel031",
      "Panel032",
      "Panel033",
      "Panel034",
      "Panel035",
      "Panel036",
      "Panel037",
      "Panel038",
      "Panel039",
      "Panel040",
      "Panel041",
      "Panel042",
      "Panel043",
      "Panel044",
      "Panel045",
      "Panel046",
      "Panel047",
      "Panel048",
      "Panel049",
      "Panel050",
      "Panel051",
      "Panel052",
      "Panel053",
      "Panel054"
    ],
    "meshCount": 100,
    "triangleCount": 23500,
    "materialAssignments": [
      {
        "name": "Birch",
        "sharedNodeUseCount": 100
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "Fence",
        "runtimeNodeName": "Fence",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -4.105,
        0.01,
        -3.1500001
      ],
      "max": [
        4.105,
        0.805,
        3.2130001
      ],
      "center": [
        0,
        0.40750000000000003,
        0.03149999999999986
      ],
      "size": [
        8.21,
        0.795,
        6.3630002
      ]
    },
    "focusTarget": [
      0,
      0.40750000000000003,
      0.03149999999999986
    ],
    "proposedExplodedOffset": [
      0,
      0,
      0.25
    ]
  },
  {
    "id": "decorative-tree-right",
    "nameEn": "Decorative tree (right)",
    "nameLo": "ຕົ້ນໄມ້ດ້ານຂວາ",
    "descriptionEn": "The separate YarnTree assembly sits on the positive X side in GLB coordinates.",
    "descriptionLo": "ຊຸດ YarnTree ຢູ່ດ້ານ X ບວກຂອງແບບຈຳລອງ.",
    "category": "environment",
    "rootNodeNames": [
      "YarnTree"
    ],
    "runtimeRootNodeNames": [
      "YarnTree"
    ],
    "transformTargets": [
      "YarnTree"
    ],
    "runtimeTransformTargets": [
      "YarnTree"
    ],
    "meshNames": [
      "Cord",
      "Cord.001",
      "Cord.002",
      "Cord.003",
      "Cord.004",
      "Cord.005",
      "Cord.006",
      "Cord.007",
      "Cord.008",
      "Cord.009",
      "Cord.010",
      "Cord.011",
      "Cord.012",
      "Cord.013",
      "Cord.014",
      "Cord.015",
      "Cord.016",
      "Detail.047",
      "Panel.055"
    ],
    "runtimeMeshNames": [
      "Cord",
      "Cord001",
      "Cord002",
      "Cord003",
      "Cord004",
      "Cord005",
      "Cord006",
      "Cord007",
      "Cord008",
      "Cord009",
      "Cord010",
      "Cord011",
      "Cord012",
      "Cord013",
      "Cord014",
      "Cord015",
      "Cord016",
      "Detail047",
      "Panel055"
    ],
    "meshCount": 19,
    "triangleCount": 8636,
    "materialAssignments": [
      {
        "name": "Leaf",
        "sharedNodeUseCount": 27
      },
      {
        "name": "Lawn",
        "sharedNodeUseCount": 11
      },
      {
        "name": "Cocoa",
        "sharedNodeUseCount": 14
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "YarnTree",
        "runtimeNodeName": "YarnTree",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        3.0719998,
        0,
        -1.2079999
      ],
      "max": [
        3.9878829,
        2.01,
        -0.292
      ],
      "center": [
        3.5299413499999996,
        1.005,
        -0.74999995
      ],
      "size": [
        0.9158830999999998,
        2.01,
        0.9159998999999999
      ]
    },
    "focusTarget": [
      3.5299413499999996,
      1.005,
      -0.74999995
    ],
    "proposedExplodedOffset": [
      0.28,
      0,
      0
    ]
  },
  {
    "id": "decorative-tree-left",
    "nameEn": "Decorative tree (left)",
    "nameLo": "ຕົ້ນໄມ້ດ້ານຊ້າຍ",
    "descriptionEn": "The separate YarnTree.001 assembly sits on the negative X side in GLB coordinates.",
    "descriptionLo": "ຊຸດ YarnTree.001 ຢູ່ດ້ານ X ລົບຂອງແບບຈຳລອງ.",
    "category": "environment",
    "rootNodeNames": [
      "YarnTree.001"
    ],
    "runtimeRootNodeNames": [
      "YarnTree001"
    ],
    "transformTargets": [
      "YarnTree.001"
    ],
    "runtimeTransformTargets": [
      "YarnTree001"
    ],
    "meshNames": [
      "Cord.017",
      "Cord.018",
      "Cord.019",
      "Cord.020",
      "Cord.021",
      "Cord.022",
      "Cord.023",
      "Cord.024",
      "Cord.025",
      "Cord.026",
      "Cord.027",
      "Cord.028",
      "Cord.029",
      "Cord.030",
      "Cord.031",
      "Cord.032",
      "Cord.033",
      "Detail.048",
      "Panel.056"
    ],
    "runtimeMeshNames": [
      "Cord017",
      "Cord018",
      "Cord019",
      "Cord020",
      "Cord021",
      "Cord022",
      "Cord023",
      "Cord024",
      "Cord025",
      "Cord026",
      "Cord027",
      "Cord028",
      "Cord029",
      "Cord030",
      "Cord031",
      "Cord032",
      "Cord033",
      "Detail048",
      "Panel056"
    ],
    "meshCount": 19,
    "triangleCount": 8636,
    "materialAssignments": [
      {
        "name": "Leaf",
        "sharedNodeUseCount": 27
      },
      {
        "name": "Lawn",
        "sharedNodeUseCount": 11
      },
      {
        "name": "Cocoa",
        "sharedNodeUseCount": 14
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "YarnTree.001",
        "runtimeNodeName": "YarnTree001",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -3.9980001,
        0,
        -0.758
      ],
      "max": [
        -3.0821171,
        1.65,
        0.158
      ],
      "center": [
        -3.5400586,
        0.825,
        -0.3
      ],
      "size": [
        0.915883,
        1.65,
        0.916
      ]
    },
    "focusTarget": [
      -3.5400586,
      0.825,
      -0.3
    ],
    "proposedExplodedOffset": [
      -0.28,
      0,
      0
    ]
  },
  {
    "id": "mounting-plate",
    "nameEn": "Mounting plate",
    "nameLo": "ແຜ່ນຍຶດ",
    "descriptionEn": "PowerPlate is a standalone model group, separate from the other circuit assemblies.",
    "descriptionLo": "PowerPlate ເປັນກຸ່ມແບບຈຳລອງແຍກຈາກຊຸດວົງຈອນອື່ນ.",
    "category": "structure",
    "rootNodeNames": [
      "PowerPlate"
    ],
    "runtimeRootNodeNames": [
      "PowerPlate"
    ],
    "transformTargets": [
      "PowerPlate"
    ],
    "runtimeTransformTargets": [
      "PowerPlate"
    ],
    "meshNames": [
      "Panel.232"
    ],
    "runtimeMeshNames": [
      "Panel232"
    ],
    "meshCount": 1,
    "triangleCount": 188,
    "materialAssignments": [
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "PowerPlate",
        "runtimeNodeName": "PowerPlate",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0
            ],
            [
              0,
              1,
              0,
              0
            ],
            [
              0,
              0,
              1,
              0
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0,
            0,
            0
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0,
          0,
          0
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -1.535,
        0.129,
        -2.5
      ],
      "max": [
        1.535,
        0.221,
        -1.02
      ],
      "center": [
        0,
        0.175,
        -1.76
      ],
      "size": [
        3.07,
        0.092,
        1.48
      ]
    },
    "focusTarget": [
      0,
      0.175,
      -1.76
    ],
    "proposedExplodedOffset": [
      0,
      -0.18,
      -0.35
    ]
  },
  {
    "id": "rfid-card",
    "nameEn": "RFID card",
    "nameLo": "ບັດ RFID",
    "descriptionEn": "The original RFIDCard assembly includes attached cord meshes and is used by the scan interaction.",
    "descriptionLo": "ຊຸດ RFIDCard ຕົ້ນສະບັບມີເມຊເຊືອກຕິດຢູ່ ແລະ ຖືກໃຊ້ໃນການສະແກນ.",
    "category": "access-control",
    "rootNodeNames": [
      "RFIDCard"
    ],
    "runtimeRootNodeNames": [
      "RFIDCard"
    ],
    "transformTargets": [
      "RFIDCard"
    ],
    "runtimeTransformTargets": [
      "RFIDCard"
    ],
    "meshNames": [
      "Cord.054",
      "Cord.055",
      "Cord.056",
      "Panel.252"
    ],
    "runtimeMeshNames": [
      "Cord054",
      "Cord055",
      "Cord056",
      "Panel252"
    ],
    "meshCount": 4,
    "triangleCount": 908,
    "materialAssignments": [
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      },
      {
        "name": "Ivory",
        "sharedNodeUseCount": 19
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "RFIDCard",
        "runtimeNodeName": "RFIDCard",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0.57
            ],
            [
              0,
              1,
              0,
              0.065
            ],
            [
              0,
              0,
              1,
              2.1500001
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0.57,
            0.065,
            2.1500001
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              0.57
            ],
            [
              0,
              1,
              0,
              0.065
            ],
            [
              0,
              0,
              1,
              2.1500001
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            0.57,
            0.065,
            2.1500001
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          0.57,
          0.065,
          2.1500001
        ]
      }
    ],
    "boundingBox": {
      "min": [
        -0.195,
        0.032,
        1.6900001
      ],
      "max": [
        1.335,
        0.1123923,
        2.6100001
      ],
      "center": [
        0.57,
        0.07219615,
        2.1500001
      ],
      "size": [
        1.53,
        0.0803923,
        0.9200000000000002
      ]
    },
    "focusTarget": [
      0.57,
      0.07219615,
      2.1500001
    ],
    "proposedExplodedOffset": [
      0.35,
      0.2,
      0.4
    ]
  },
  {
    "id": "rfid-key-fob",
    "nameEn": "RFID key fob",
    "nameLo": "ພວງກະແຈ RFID",
    "descriptionEn": "BlueFob is the modeled key fob used as the unauthorized simulated credential.",
    "descriptionLo": "BlueFob ແມ່ນພວງກະແຈທີ່ຈຳລອງ ແລະ ໃຊ້ເປັນບັດທີ່ບໍ່ອະນຸຍາດໃນການທົດລອງ.",
    "category": "access-control",
    "rootNodeNames": [
      "BlueFob"
    ],
    "runtimeRootNodeNames": [
      "BlueFob"
    ],
    "transformTargets": [
      "BlueFob"
    ],
    "runtimeTransformTargets": [
      "BlueFob"
    ],
    "meshNames": [
      "Cord.057",
      "Cord.058",
      "Detail.094"
    ],
    "runtimeMeshNames": [
      "Cord057",
      "Cord058",
      "Detail094"
    ],
    "meshCount": 3,
    "triangleCount": 1248,
    "materialAssignments": [
      {
        "name": "PCB",
        "sharedNodeUseCount": 13
      },
      {
        "name": "Aluminium",
        "sharedNodeUseCount": 30
      }
    ],
    "originalTransform": [
      {
        "glbNodeName": "BlueFob",
        "runtimeNodeName": "BlueFob",
        "localTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              1.99
            ],
            [
              0,
              1,
              0,
              0.12
            ],
            [
              0,
              0,
              1,
              2.0999999
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            1.99,
            0.12,
            2.0999999
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "worldTransform": {
          "matrix": [
            [
              1,
              0,
              0,
              1.99
            ],
            [
              0,
              1,
              0,
              0.12
            ],
            [
              0,
              0,
              1,
              2.0999999
            ],
            [
              0,
              0,
              0,
              1
            ]
          ],
          "position": [
            1.99,
            0.12,
            2.0999999
          ],
          "quaternionXYZW": [
            0,
            0,
            0,
            1
          ],
          "scale": [
            1,
            1,
            1
          ]
        },
        "pivotWorld": [
          1.99,
          0.12,
          2.0999999
        ]
      }
    ],
    "boundingBox": {
      "min": [
        1.6600001,
        0.019,
        1.499
      ],
      "max": [
        2.3199999,
        0.221,
        2.4899998
      ],
      "center": [
        1.99,
        0.12,
        1.9944999
      ],
      "size": [
        0.6599998,
        0.202,
        0.9909998
      ]
    },
    "focusTarget": [
      1.99,
      0.12,
      1.9944999
    ],
    "proposedExplodedOffset": [
      0.55,
      0.1,
      0.3
    ]
  }
] as const satisfies readonly RfidComponentMetadata[];

/** These objects are generated in RfidScene.tsx and do not originate in the GLB. */
export const RFID_RUNTIME_OBJECTS = [
  {
    "name": "RFID_Lab_Dynamic_LCD",
    "kind": "runtime mesh",
    "source": "Added above LCDScreen for the dynamic CanvasTexture."
  },
  {
    "name": "RFIDReader_Scan_Hitbox",
    "kind": "runtime mesh",
    "source": "Transparent scan hitbox attached to RFIDReader."
  },
  {
    "name": "RFID_Lab_Green_LED_Glow",
    "kind": "runtime point light",
    "source": "Localized green LED wall illumination."
  },
  {
    "name": "RFID_Lab_Red_LED_Glow",
    "kind": "runtime point light",
    "source": "Localized red LED wall illumination."
  },
  {
    "name": "RFID_Lab_Green_LED_Glow_Sprite",
    "kind": "runtime sprite",
    "source": "Green LED radial glow."
  },
  {
    "name": "RFID_Lab_Red_LED_Glow_Sprite",
    "kind": "runtime sprite",
    "source": "Red LED radial glow."
  },
  {
    "name": "BoxHelper",
    "kind": "runtime helper",
    "source": "Default object name of the selected-component THREE.BoxHelper."
  }
] as const;

export const RFID_GLB_AUDIT = {
  "source": "public/models/rfid/RFID-v2.glb",
  "glbBytes": 3232272,
  "glbVersion": 2,
  "glbNodeCount": 490,
  "sceneNodeCount": 490,
  "meshDefinitionCount": 466,
  "meshNodeCount": 466,
  "triangleCount": 87443,
  "materialCount": 22,
  "threeVersion": "0.187.0",
  "runtimeSceneRoot": "Scene",
  "runtimeSceneTraverseCount": 491,
  "runtimeGltfNodeCount": 490,
  "runtimeMeshNodeCount": 466,
  "runtimeNodeNamesChanged": 455,
  "mappedUniqueMeshNames": 466,
  "completeMeshCoverage": true
} as const;
