(() => {
  const map = document.querySelector(".voyage-map");
  const sailing = map.querySelector(".voyage-sailing");
  const startButton = document.querySelector(".voyage-start");
  const startHint = map.querySelector(".voyage-start-hint");
  const boat = map.querySelector(".voyage-boat");
  const hint = document.querySelector("#voyage-hint");
  const dock = document.querySelector(".voyage-dock");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const descriptions = new Map(
    Array.from(document.querySelectorAll(".project-card"), (card) => [
      card.href, card.querySelector(".project-subtitle").textContent.trim(),
    ])
  );
  const islands = Array.from(map.querySelectorAll(".voyage-island"), (link) => ({
    link,
    drawing: link.querySelector("svg"),
    name: link.getAttribute("aria-label") || link.querySelector("span").textContent.trim(),
    description: descriptions.get(link.href) || document.querySelector(".final-banner p").textContent.trim(),
  }));
  const directions = new Map([
    ["arrowleft", [-1, 0]], ["a", [-1, 0]], ["arrowright", [1, 0]], ["d", [1, 0]],
    ["arrowup", [0, -1]], ["w", [0, -1]], ["arrowdown", [0, 1]], ["s", [0, 1]],
  ]);
  const held = new Set();
  const speed = 120;
  const frameInterval = 1000 / 30;
  const approachDistance = 28;
  let bounds;
  let position;
  let nearby;
  let frame = 0;
  let previousTime;
  let onScreen = false;
  let hasSailed = false;

  function fits(x, y) {
    if (x < bounds.halfWidth || x > bounds.width - bounds.halfWidth
      || y < bounds.halfHeight || y > bounds.height - bounds.halfHeight) return false;
    return islands.every(({ shore }) =>
      x <= shore.left || x >= shore.right || y <= shore.top || y >= shore.bottom
    );
  }

  function showNearby(island) {
    if (island === nearby) return;
    if (nearby) nearby.link.classList.remove("is-near");
    nearby = island;
    dock.hidden = !island;
    if (!island) {
      dock.replaceChildren();
      return;
    }
    island.link.classList.add("is-near");
    const name = document.createElement("strong");
    name.textContent = island.name;
    const description = document.createElement("span");
    description.textContent = island.description;
    const instruction = document.createElement("span");
    instruction.textContent = "Press Enter to visit";
    dock.replaceChildren(name, description, instruction);
  }

  function draw() {
    if (!bounds) return;
    boat.style.left = `${position.x / bounds.width * 100}%`;
    boat.style.top = `${position.y / bounds.height * 100}%`;
    if (motion.matches || document.activeElement !== sailing) return;
    let closest;
    let bestDistance = approachDistance;
    for (const island of islands) {
      const { left, right, top, bottom } = island.shore;
      const distance = Math.hypot(
        Math.max(left - position.x, 0, position.x - right),
        Math.max(top - position.y, 0, position.y - bottom)
      );
      if (distance <= bestDistance) {
        closest = island;
        bestDistance = distance;
      }
    }
    showNearby(closest);
  }

  function layout() {
    const rect = sailing.getBoundingClientRect();
    const boatRect = boat.getBoundingClientRect();
    if (rect.width <= boatRect.width || rect.height <= boatRect.height) return;
    const next = {
      x: rect.width * (bounds ? position.x / bounds.width : .5),
      y: rect.height * (bounds ? position.y / bounds.height : .62),
    };
    bounds = {
      width: rect.width, height: rect.height,
      halfWidth: boatRect.width / 2, halfHeight: boatRect.height / 2,
    };
    for (const island of islands) {
      const art = island.drawing.getBoundingClientRect();
      // Enclose the visible SVG shoreline (including its ink stroke), then pad for the boat.
      island.shore = {
        left: art.left - rect.left - bounds.halfWidth,
        right: art.right - rect.left + bounds.halfWidth,
        top: art.top - rect.top + art.height * .42 - bounds.halfHeight,
        bottom: art.bottom - rect.top + bounds.halfHeight,
      };
    }
    position = fits(next.x, next.y) ? next : { x: bounds.width * .5, y: bounds.height * .62 };
    draw();
  }

  function canSail() {
    return bounds && onScreen && !document.hidden && !motion.matches && document.activeElement === sailing;
  }

  function syncAnimation() {
    const animate = onScreen && !document.hidden && !motion.matches;
    map.classList.toggle("is-visible", animate);
    if (!animate) stop();
  }

  function stop() {
    held.clear();
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = undefined;
  }

  function animate(now) {
    frame = 0;
    if (!held.size || !canSail()) { stop(); return; }
    if (previousTime === undefined) previousTime = now - frameInterval;
    const elapsed = now - previousTime;
    if (elapsed >= frameInterval - .5) {
      previousTime = now;
      let dx = 0;
      let dy = 0;
      for (const key of held) {
        const [x, y] = directions.get(key);
        dx += x;
        dy += y;
      }
      const distance = speed * Math.min(elapsed, 50) / 1000;
      const scale = distance / (Math.hypot(dx, dy) || 1);
      const nextX = position.x + dx * scale;
      const nextY = position.y + dy * scale;
      const wasX = position.x;
      const wasY = position.y;
      if (fits(nextX, position.y)) position.x = nextX;
      if (fits(position.x, nextY)) position.y = nextY;
      if (!hasSailed && (position.x !== wasX || position.y !== wasY)) {
        hasSailed = true;
        startHint.hidden = true;
      }
      draw();
    }
    frame = requestAnimationFrame(animate);
  }

  function applyMotionPreference() {
    stop();
    showNearby();
    map.classList.toggle("is-reduced", motion.matches);
    hint.hidden = motion.matches;
    startButton.hidden = motion.matches;
    startHint.hidden = motion.matches || hasSailed;
    if (motion.matches) {
      sailing.blur();
      sailing.removeAttribute("tabindex");
      if (bounds) {
        position = { x: bounds.width * .5, y: bounds.height * .62 };
        draw();
      }
    } else {
      sailing.tabIndex = 0;
    }
    syncAnimation();
  }

  startButton.addEventListener("click", () => sailing.focus());
  sailing.addEventListener("click", () => sailing.focus());
  sailing.addEventListener("focus", draw);
  sailing.addEventListener("blur", () => { stop(); showNearby(); });
  sailing.addEventListener("keydown", (event) => {
    if (document.activeElement !== sailing || motion.matches || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      startButton.focus({ preventScroll: true });
      return;
    }
    if (event.key === "Enter" && nearby) {
      event.preventDefault();
      nearby.link.click();
      return;
    }
    const key = event.key.toLowerCase();
    if (!directions.has(key)) return;
    event.preventDefault();
    if (!canSail()) return;
    held.add(key);
    if (!frame) frame = requestAnimationFrame(animate);
  });
  sailing.addEventListener("keyup", (event) => {
    held.delete(event.key.toLowerCase());
    if (!held.size) stop();
  });
  window.addEventListener("blur", stop);
  document.addEventListener("visibilitychange", syncAnimation);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncAnimation();
  }).observe(map);
  new ResizeObserver(layout).observe(map);
  motion.addEventListener("change", applyMotionPreference);
  layout();
  applyMotionPreference();
})();
