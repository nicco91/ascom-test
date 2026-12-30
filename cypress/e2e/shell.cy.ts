describe("Patient management", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/patients", { body: [] });
  });
  it("displays the page heading", () => {
    cy.visit("/");
    cy.contains("main h1", "Patient management").should("be.visible");
  });

  it("uses the shared border token instead of inheriting text color", () => {
    cy.visit("/");
    cy.get("main")
      .invoke("css", "--border", "rgb(100, 120, 140)")
      .should("have.css", "border-bottom-color", "rgb(100, 120, 140)");
  });
});
