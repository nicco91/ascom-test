describe("Patient API boundary", () => {
  it("blocks foreign origins before routing any API path", () => {
    for (const url of ["/api/patients?unexpected=true", "/api/other/nested"]) {
      cy.request({
        url,
        headers: { Origin: "https://example.org" },
        failOnStatusCode: false,
      })
        .its("status")
        .should("equal", 403);
    }
  });

  it("rejects unexpected query parameters without contacting Digistat", () => {
    cy.request({
      url: "/api/patients?unexpected=true",
      failOnStatusCode: false,
    }).then((response) => {
      expect(response.status).to.equal(400);
      expect(response.headers["cache-control"]).to.include("no-store");
    });
  });

  it("does not expose a patient write handler", () => {
    cy.request({
      method: "PATCH",
      url: "/api/patients",
      failOnStatusCode: false,
    })
      .its("status")
      .should("equal", 405);
  });
});
