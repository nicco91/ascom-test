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

  it("rejects PATCH on the collection", () => {
    cy.request({
      method: "PATCH",
      headers: { Origin: "http://127.0.0.1:4173" },
      url: "/api/patients",
      failOnStatusCode: false,
    })
      .its("status")
      .should("equal", 405);
  });
  it("rejects collection POST and malformed item IDs before upstream access", () => {
    cy.request({
      method: "POST",
      url: "/api/patients",
      failOnStatusCode: false,
    })
      .its("status")
      .should("equal", 405);
    cy.request({
      method: "PATCH",
      url: "/api/patients/invalid",
      headers: { Origin: "http://127.0.0.1:4173" },
      body: {},
      failOnStatusCode: false,
    })
      .its("status")
      .should("equal", 400);
  });
});
