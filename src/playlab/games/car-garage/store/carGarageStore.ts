"use client";

import { MODULE_IDS } from "@games/car-garage/constants/rounds";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";

/** Build-a-Car Garage's progress — Count & Match's store, its own key. */
export const useCarGarageStore = createModuleStore("car-garage-progress", MODULE_IDS);
