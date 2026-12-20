import project from "../../project.json" with { type: "json" };

document.querySelector("#app")!.innerHTML =
  `<main><strong>AI for Accessibility · Development preview</strong><h1>${project.name}</h1><p>On-device cursor assistance for people with hand tremor.</p><section><h2>Try the sample target</h2><button id="target">Confirm refill</button><p role="status">Fictional form. No order will be placed. The assistance demo is in development.</p></section><p>An educational prototype. No clinical claims. Built with substantial generative AI assistance.</p><a href="https://github.com/${project.user}/${project.slug}">Source and development log</a></main>`;
document.querySelector("#target")!.addEventListener("click", () => {
  document.querySelector('[role="status"]')!.textContent = "Target reached. Nothing was submitted.";
});
