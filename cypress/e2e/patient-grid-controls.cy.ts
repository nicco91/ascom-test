describe("Patient grid controls", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/patients", {
      body: [
        {
          id: 1,
          familyName: "Vale",
          givenName: "Alex",
          birthDate: "2002-01-01T00:00:00",
          parameters: Array.from({ length: 10 }, () => ({ alarm: true })),
        },
        {
          id: 2,
          familyName: "Alexander",
          givenName: "Sam",
          birthDate: "1980-12-31T00:00:00",
          parameters: [{}, {}],
        },
        {
          id: 3,
          familyName: "Hill",
          birthDate: "1990-03-15T00:00:00",
          parameters: [{ alarm: true }],
        },
      ],
    });
    cy.visit("/");
  });
  it("combines filters, distinguishes no matches and clears both controls", () => {
    cy.viewport(768, 1024);
    cy.get("table").then((table) => {
      cy.contains('[role="status"]', "3 of 3 patients")
        .should((summary) => {
          expect(summary.get(0).getBoundingClientRect().top).to.be.at.least(
            table.get(0).getBoundingClientRect().bottom,
          );
        })
        .and("have.css", "text-align", "right");
    });
    cy.contains("button", "Reset filters")
      .should("be.visible")
      .and("be.disabled");
    cy.get('input[type="search"]').type("aLeX");
    cy.contains("2 of 3 patients");
    cy.get('[role="combobox"]').then((status) => {
      cy.contains("button", "Reset filters")
        .should("be.enabled")
        .and((reset) => {
          expect(reset.get(0).getBoundingClientRect().left).to.be.at.least(
            status.get(0).getBoundingClientRect().right,
          );
        });
    });
    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', /^Alarm$/).click();
    cy.contains("1 of 3 patients");
    cy.get("tbody tr").should("have.length", 1).and("contain", "Vale");
    cy.get('[role="combobox"]').click();
    cy.contains('[role="option"]', "No alarm").click();
    cy.get("tbody tr").should("have.length", 1).and("contain", "Alexander");
    cy.get('input[type="search"]').type("z");
    cy.contains("tbody td", "No matching patients").should("be.visible");
    cy.get('[role="group"][aria-label="Patients"]').scrollTo("right");
    cy.contains("tbody p", "No matching patients")
      .should("be.visible")
      .and((message) => {
        const rect = message.get(0).getBoundingClientRect();
        expect(rect.left).to.be.greaterThan(0);
        expect(rect.right).to.be.lessThan(768);
      });
    cy.contains("button", "Reset filters").click();
    cy.contains("button", "Reset filters")
      .should("be.visible")
      .and("be.disabled");
    cy.get('input[type="search"]').should("have.focus");
    cy.get('input[type="search"]').should("have.value", "");
    cy.get('[role="combobox"]').should("contain", "All statuses");
    cy.get("tbody tr").should("have.length", 3);
  });
  it("keeps direction next to the mobile field and restores the original sequence", () => {
    cy.viewport(320, 568);
    cy.get('[aria-label="Sort patients"]')
      .should("contain", "Default order")
      .then((field) => {
        cy.get('[aria-label="Sort descending"]')
          .should("be.disabled")
          .and((button) => {
            const gap =
              button.get(0).getBoundingClientRect().left -
              field.get(0).getBoundingClientRect().right;
            expect(gap).to.be.within(0, 8);
          });
      });
    cy.get('[aria-label="Sort patients"]').click();
    cy.contains('[role="option"]', /^Parameters$/).click();
    cy.get("li").first().should("contain", "Hill");
    cy.get('[aria-label="Sort descending"]').click();
    cy.get("li").first().should("contain", "Vale");
    cy.get('[aria-label="Sort patients"]').click();
    cy.contains('[role="option"]', /^Family name$/).click();
    cy.get("li").first().should("contain", "Alexander");
    cy.get('[aria-label="Sort patients"]').click();
    cy.contains('[role="option"]', "Default order").click();
    cy.get("li").first().should("contain", "Vale");
  });
  it("keeps search, alarm and sort when switching between cards and table", () => {
    cy.viewport(375, 667);
    cy.get('input[type="search"]').type("ale");
    cy.get('button[aria-label="Filters"]').click();
    cy.get('[aria-label="Filter by status"]').click();
    cy.contains('[role="option"]', /^Alarm$/).click();
    cy.get('[aria-label="Sort patients"]').click();
    cy.get('[role="option"]').should("have.length", 7);
    cy.contains('[role="option"]', /^Parameters$/).click();
    cy.get('[aria-label="Sort descending"]').click();
    cy.get('button[aria-label="Filters"]').click();
    cy.get('ul[aria-label="Patients"] li')
      .should("have.length", 1)
      .and("contain", "Vale");
    cy.viewport(1280, 720);
    cy.contains("th", "Parameters").should(
      "have.attr",
      "aria-sort",
      "descending",
    );
    cy.get('input[type="search"]').should("have.value", "ale");
    cy.get("tbody tr").should("have.length", 1);
    cy.viewport(375, 667);
    cy.contains("button", "Remove filter").click();
    cy.get('ul[aria-label="Patients"] li')
      .should("have.length", 2)
      .first()
      .should("contain", "Vale");
    cy.get("input[type=search]").type("zz");
    cy.contains("No matching patients").should("be.visible");
    cy.get('button[aria-label="Filters"]').click();
    cy.contains("button", "Reset filters").click();
    cy.get("input[type=search]").should("have.focus");
    cy.get('ul[aria-label="Patients"] li').should("have.length", 3);
    cy.get('[aria-label="Sort patients"]')
      .should("contain", "Parameters")
      .click();
    cy.contains('[role="option"]', "Default order").click();
    cy.get('[aria-label="Sort descending"]').should("be.disabled");
  });
  it("orders calendar dates, numeric counts and alarm state", () => {
    cy.contains("button", "Birth date").click();
    cy.get("tbody tr").first().should("contain", "Alexander");
    cy.contains("button", "Parameters").click();
    cy.get("tbody tr").first().should("contain", "Hill");
    cy.get("tbody tr").last().should("contain", "Vale");
    cy.contains("button", "Parameters").click();
    cy.get("tbody tr").last().should("contain", "Hill");
    cy.contains("button", "Status").click();
    cy.get("tbody tr").first().should("contain", "Alexander");
    cy.contains("button", "Status").click();
    cy.get("tbody tr").last().should("contain", "Alexander");
    cy.contains("button", "Status").click();
    cy.get("tbody tr").first().should("contain", "Vale");
  });
});
