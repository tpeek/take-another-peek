export const motionButton = `<button type="button" class="bay-motion scene-motion" hidden aria-label="Pause scenery"></button>`;

export function enableMotion(scene) {
  const motion = scene.querySelector(".bay-motion");
  motion.hidden = false;
  motion.onclick = () => {
    const paused = scene.classList.toggle("paused");
    motion.setAttribute("aria-label", paused ? "Play scenery" : "Pause scenery");
  };
}
