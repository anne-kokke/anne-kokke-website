(() => {
  window.akBeltSizes = {
    "women-belt": { M: "M: 29″–34″", L: "L: 33″–38″" },
    "men-belt": {
      "29-33": "29″–33″",
      "33-37": "33″–37″",
      "37-41": "37″–41″",
      "42-48": "42″–48″",
      "48-55": "Oversize 48″–55″",
    },
  };

  // Sample models. List the size codes offered for each model.
  window.akBeltProducts = {
    "women-belt": { group: "women", name: "Oval Buckle Belt", color: "Dark Brown", availableSizes: ["M", "L"] },
    "women-belt-slim": { group: "women", name: "Classic Slim Belt", color: "Dark Brown", availableSizes: ["M"] },
    "women-belt-everyday": { group: "women", name: "Everyday Belt", color: "Dark Brown", availableSizes: ["L"] },
    "men-belt": { group: "men", name: "Classic Belt", color: "Black", availableSizes: ["29-33", "33-37", "37-41", "42-48", "48-55"] },
    "men-belt-city": { group: "men", name: "City Belt", color: "Black", availableSizes: ["29-33", "33-37", "37-41"] },
    "men-belt-essential": { group: "men", name: "Essential Belt", color: "Black", availableSizes: ["33-37", "42-48", "48-55"] },
  };
  for (const product of Object.values(window.akBeltProducts)) {
    product.image = `/sample-${product.group}-belt.webp`;
    product.price = "สอบถามราคา";
  }
})();
