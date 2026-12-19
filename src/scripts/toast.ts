// A short note at the bottom of the screen ("Link copied"), which screen readers read out too.
let box: HTMLElement | undefined;
let timer = 0;

export function toast(message: string) {
  if (!box) {
    box = document.createElement("div");
    box.className = "toast";
    box.setAttribute("role", "status");
    document.body.append(box);
  }
  const el = box;
  el.textContent = "";
  // a beat later, so a new live region is announced
  requestAnimationFrame(() => {
    el.textContent = message;
    el.dataset.show = "";
  });
  clearTimeout(timer);
  timer = window.setTimeout(() => delete el.dataset.show, 2400);
}

/** Copy text to the clipboard; also where the Clipboard API isn't allowed. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}
