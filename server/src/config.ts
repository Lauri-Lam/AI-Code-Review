import "dotenv/config";
import { parseConfig } from "./configParser.js";

export const config = parseConfig(process.env);
