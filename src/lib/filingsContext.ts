import { createContext, useContext } from "react";
import type { FilingsData } from "@/types";

/** Filing data is read deep inside analysis views; context avoids threading it. */
export const FilingsContext = createContext<FilingsData | null>(null);
export const useFilings = () => useContext(FilingsContext);
