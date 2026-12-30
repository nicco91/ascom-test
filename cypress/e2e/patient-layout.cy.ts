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
