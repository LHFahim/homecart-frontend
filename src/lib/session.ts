import { cache } from "react";

import { auth } from "@/auth";

/** Reads the session once per page load, however many API calls need it. */
export const getSession = cache(() => auth());
