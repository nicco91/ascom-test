it("checks long values at increased zoom", () => {
  cy.viewport(1280, 720);
  cy.intercept("GET", "/api/patients", {
    body: [
      {
        id: 1,
        familyName: "Vale".repeat(24),
        givenName: "Alex".repeat(24),
        sex: "M",
        parameters: Array.from({ length: 100 }, (_, i) => ({
          name: "Reading".repeat(8) + i,
          value: 123456.78,
          alarm: i === 99,
        })),
      },
    ],
  });
  cy.intercept("PATCH", "/api/**", { statusCode: 500 });
  cy.visit("/");
  cy.get("html").invoke("css", "zoom", "200%");
  cy.contains("button", "Vale").should("be.visible");
  cy.contains("button", "Vale").click();
  cy.get("[role=dialog]").should("be.visible");
  cy.get("[role=dialog]").should((dialog) => {
    const node = dialog.get(0);
    expect(node.scrollHeight).to.equal(node.clientHeight);
    expect(node.scrollWidth).to.equal(node.clientWidth);
  });
  cy.get("[role=dialog] input").first().should("be.visible");
  cy.contains("button", "Save changes").should("be.visible");
  cy.get('[role="group"][aria-label="Parameters"]').scrollTo("bottom");
  cy.contains("td", "Reading".repeat(8) + "99").should("be.visible");
});

it("provides contrasting controls, muted text and alarm badges", () => {
  cy.intercept("GET", "/api/patients", {
    body: [{ id: 1, parameters: [{ alarm: true }] }],
  });
  cy.visit("/");
  cy.contains("td", "Alarm").should("be.visible");
  cy.document().then((doc) => {
    const context = doc.createElement("canvas").getContext("2d");
    if (!context) throw new Error("Missing browser color support");
    const luminance = (token: string) => {
      context.fillStyle = getComputedStyle(doc.documentElement)
        .getPropertyValue(token)
        .trim();
      context.fillRect(0, 0, 1, 1);
      return context
        .getImageData(0, 0, 1, 1)
        .data.slice(0, 3)
        .reduce((sum, byte, index) => {
          const value = byte / 255;
          const linear =
            value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
          return sum + linear * ([0.2126, 0.7152, 0.0722][index] ?? 0);
        }, 0);
    };
    for (const [foreground, background, minimum] of [
      ["--input", "--background", 3],
      ["--ring", "--muted", 3],
      ["--muted-foreground", "--muted", 4.5],
      ["--destructive", "--background", 4.5],
    ] as const) {
      expect(
        (luminance(background) + 0.05) / (luminance(foreground) + 0.05),
        foreground,
      ).to.be.at.least(minimum);
    }
  });
});
