// Accessible tabs. A [data-tabs] element holds role="tab" buttons (aria-controls points at their
// panel) and the role="tabpanel" panels. Click or arrow keys switch; the chosen tab is the only
// one in the tab order. If no tab starts selected, no panel shows until the visitor picks one
// (the first tab is the one in the tab order). Returns a function to select a tab from code.
export function initTabs(root: HTMLElement, onChange?: (index: number, byUser: boolean) => void) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls") ?? ""));

  const show = (index: number) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on || (index < 0 && i === 0) ? 0 : -1;
      const panel = panels[i];
      if (panel) panel.hidden = !on;
    });
  };
  const select = (index: number, byUser = false, focus = false) => {
    show(index);
    if (focus) tabs[index]?.focus();
    onChange?.(index, byUser);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i, true));
    tab.addEventListener("keydown", (event) => {
      const last = tabs.length - 1;
      const keys: Record<string, number> = {
        ArrowRight: i === last ? 0 : i + 1,
        ArrowDown: i === last ? 0 : i + 1,
        ArrowLeft: i === 0 ? last : i - 1,
        ArrowUp: i === 0 ? last : i - 1,
        Home: 0,
        End: last,
      };
      const next = keys[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next, true, true);
    });
  });

  const start = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
  root.toggleAttribute("data-ready", true);
  if (start < 0) show(-1);
  else select(start);
  return (index: number) => select(index);
}
