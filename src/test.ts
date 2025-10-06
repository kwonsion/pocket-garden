import { nextResetLocal, msToHMS } from "./lib/time";

console.log("typeof nextResetLocal():", typeof nextResetLocal());
const delta = Number(nextResetLocal()) - Date.now();
console.log("delta(ms):", delta);
console.log("countdown:", msToHMS(delta));
