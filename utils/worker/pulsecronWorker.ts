import { initializePulseCron } from "@/utils/pulsecron";

(async () => {
  console.log("Starting PulseCron Worker...");
  const pulsecron = await initializePulseCron();

  process.on("SIGTERM", async () => {
    console.log("Gracefully stopping PulseCron...");
    await pulsecron.stop();
    process.exit(0);
  });

  process.on("SIGINT", async () => {
    console.log("Gracefully stopping PulseCron...");
    await pulsecron.stop();
    process.exit(0);
  });
})(); 