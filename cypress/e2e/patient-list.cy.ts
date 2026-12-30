describe("Patient list", () => {
  it("keeps all columns accessible on narrow screens", () => {
    cy.viewport(375, 667);
    cy.intercept("GET", "/api/patients", {
      body: [
        {
          id: 1,
          familyName: "Vale",
          givenName: "Alex",
          birthDate: "2000-02-29T00:00:00+12:00",
          parameters: [{ alarm: true }, { alarm: true }],
        },
        { id: 2, familyName: "Lane", parameters: [] },
      ],
    });
    cy.visit("/");
    cy.contains("td", "Vale").should("have.css", "font-weight", "400");
    for (const label of ["Birth date", "Parameters"])
      cy.contains("th", label).should("have.css", "text-align", "right");
    cy.contains("td", "29 Feb 2000").should("have.css", "text-align", "right");
    cy.contains("tr", "Vale")
      .should("contain", "29 Feb 2000")
      .and("contain", "Alarm")
      .find("td")
      .eq(4)
      .should("have.text", "2")
      .and("have.css", "text-align", "right");
    cy.contains("tr", "Lane").should("contain", "None").and("contain", "0");
    cy.get("main").should((elements) => {
      const main = elements.get(0);
      expect(main.scrollWidth).to.equal(main.clientWidth);
    });
    cy.get('[role="group"][aria-label="Patients"]')
      .focus()
      .should("have.focus")
      .scrollTo("right");
    cy.contains("Alarm").should("be.visible");
  });
  it("retries a failed request and displays an empty list", () => {
    cy.intercept("GET", "/api/patients", { body: [] });
    cy.intercept(
      { method: "GET", url: "/api/patients", times: 1 },
      { statusCode: 503 },
    );
    cy.visit("/");
    cy.contains("button", "Try again").click();
    cy.contains("tbody td", "No patients available.").should("be.visible");
  });
});
