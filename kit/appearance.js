/* UI Kit v1: maps the documented host snapshot to scoped CSS properties. */
function connectOrionAppearance(appearance = window.orion?.appearance) {
  if (!appearance) return () => {};

  // Own a dedicated stylesheet so releasing the theme cannot erase author styles.
  const root = document.documentElement;
  const sheet = document.createElement("style");
  document.head.append(sheet);
  const index = sheet.sheet.insertRule(':root[data-osdk-theme="orion"] {}');
  const declarations = sheet.sheet.cssRules[index].style;
  const colorTokens = {
    background: "background", panel: "panel", raised: "raised", text: "text",
    secondary: "secondary", muted: "muted", line: "line", hover: "hover",
    accent: "accent", onAccent: "on-accent", error: "error",
  };
  const surfaceFallbacks = {
    navigation: "panel", reading: "panel", raised: "raised", transient: "raised", control: "raised",
  };

  function apply(next) {
    if (next?.version !== 1 || next.mode !== "orion") {
      delete root.dataset.osdkTheme;
      return;
    }
    for (const [key, token] of Object.entries(colorTokens)) {
      declarations.setProperty(`--osdk-${token}`, next.colors[key]);
    }
    for (const [role, fallback] of Object.entries(surfaceFallbacks)) {
      declarations.setProperty(`--osdk-surface-${role}`,
        next.reduceTransparency ? next.colors[fallback] : next.surfaces?.[role] ?? next.colors[fallback]);
    }
    for (const radius of ["small", "medium", "large"]) {
      declarations.setProperty(`--osdk-radius-${radius}`, `${next.radii[radius]}px`);
    }
    declarations.colorScheme = next.colorScheme;
    root.dataset.osdkTheme = "orion";
  }

  apply(appearance.get());
  const unsubscribe = appearance.subscribe(apply);
  return () => {
    unsubscribe();
    delete root.dataset.osdkTheme;
    sheet.remove();
  };
}
