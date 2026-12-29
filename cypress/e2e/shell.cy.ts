describe("Patient management", () => {
  it("displays the page heading", () => {
    cy.visit("/");
    cy.contains("main h1", "Patient management").should("be.visible");
  });
});
