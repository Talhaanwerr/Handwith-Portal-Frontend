"use client";

import { MODULE_IDS } from "@shared/art/tiny-toy-shop/rounds";
import { createModuleStore } from "@shared/kits/ng/store/createModuleStore";

/** Tiny Toy Shop's progress — the shared module store, its own key. */
export const useTinyToyShopStore = createModuleStore("tiny-toy-shop-progress", MODULE_IDS);
