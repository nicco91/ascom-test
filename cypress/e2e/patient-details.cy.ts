describe("Patient details", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/patients", {
      body: [
        {
          id: 1,
          familyName: "Vale",
          givenName: "Alex",
          sex: "M",
          birthDate: "1985-03-15T00:00:00",
          parameters: Array.from({ length: 100 }, (_, index) => ({
            name: "Reading " + (index + 1),
            value: index,
            alarm: index === 99,
          })),
        },
        { id: 2, familyName: "Lane", parameters: null },
      ],
    });
    cy.intercept("PATCH", "/api/**", { statusCode: 405 }).as("writes");
    cy.visit("/");
  });
  afterEach(() => {
    cy.get("@writes.all").should("have.length", 0);
  });
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [768, 1024],
    [667, 375],
    [375, 667],
    [320, 480],
    [640, 360],
  ] as const) {
    it(`scrolls only the readings at ${width} by ${height}`, () => {
      cy.viewport(width, height);
      cy.get("main").should((main) =>
        expect(main.get(0).scrollWidth).to.equal(main.get(0).clientWidth),
      );
      cy.contains(width < 768 ? "button" : "td", "Alex").click();
      cy.get('[role="dialog"] header, [data-slot="dialog-header"]')
        .contains("Alarm")
        .should("be.visible");
      cy.get('[role="dialog"]')
        .should("be.visible")
        .and((dialog) => {
          const node = dialog.get(0);
          const field = dialog.find("input").get(0).getBoundingClientRect();
          const readings = dialog
            .find('[aria-label="Parameters"]')
            .get(0)
            .getBoundingClientRect();
          if (width >= 1024)
            expect(readings.left).to.be.greaterThan(field.right);
          else expect(readings.top).to.be.greaterThan(field.bottom);
          expect(node.scrollHeight).to.equal(node.clientHeight);
          expect(node.scrollWidth).to.equal(node.clientWidth);
        });
      cy.get('[role="group"][aria-label="Parameters"]')
        .focus()
        .scrollTo("bottom");
      cy.contains("td", "Reading 100").should("be.visible");
      cy.contains("th", "Value").should("be.visible");
      cy.contains("button", "Cancel").should("be.visible").click();
      cy.get('[role="dialog"]').should("not.exist");
      cy.focused().should(
        "have.attr",
        "aria-label",
        "View details for Alex Vale",
      );
    });
  }
  it("opens on Enter, traps Tab and moves between radio choices", () => {
    cy.get('button[aria-label="View details for Alex Vale"]').focus();
    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.focused().should("have.value", "Vale");
    cy.get('[role="dialog"] button[aria-checked="true"]').focus();
    cy.press(Cypress.Keyboard.Keys.RIGHT);
    cy.contains("label", "Female")
      .find("[role=radio]")
      .should("have.attr", "aria-checked", "true");
    cy.contains("button", "Close").focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.focused().should("have.value", "Vale");
  });
  it("opens by keyboard and preserves active controls", () => {
    cy.get('input[type="search"]').type("lan");
    cy.contains("button", "Parameters").click();
    cy.contains("button", "Status").focus();
    cy.press(Cypress.Keyboard.Keys.TAB);
    cy.get('button[aria-label="View details for Lane"]').should("have.focus");
    cy.press(Cypress.Keyboard.Keys.SPACE);
    cy.contains("No parameters available.").should("be.visible");
    cy.focused().should("have.value", "Lane").type("{esc}");
    cy.get('button[aria-label="View details for Lane"]').should("have.focus");
    cy.get('input[type="search"]').should("have.value", "lan");
    cy.contains("th", "Parameters").should(
      "have.attr",
      "aria-sort",
      "ascending",
    );
  });
  it("keeps edits on request and discards without saving", () => {
    cy.get('button[aria-label="View details for Alex Vale"]').click();
    cy.get('[role="dialog"] input').first().clear().type("Stone");
    cy.contains("label", "Male")
      .find('[role="radio"]')
      .should("have.attr", "aria-checked", "true");
    cy.contains("label", "Female").click();
    cy.contains("label", "Female")
      .find('[role="radio"]')
      .should("have.attr", "aria-checked", "true");
    cy.contains("button", "Cancel").click();
    cy.contains("button", "Keep editing").should("have.focus").click();
    cy.get('[role="dialog"] input')
      .first()
      .should("have.value", "Stone")
      .type("{esc}");
    cy.contains("button", "Discard changes").click();
    cy.get('button[aria-label="View details for Alex Vale"]').should(
      "have.focus",
    );
    cy.contains("td", "Male").should("be.visible");
  });
  for (const [from, to] of [
    [1280, 375],
    [375, 1280],
  ] as const) {
    it(`returns focus to the same patient after resizing from ${from} to ${to}`, () => {
      cy.viewport(from, 720);
      const action = 'button[aria-label="View details for Alex Vale"]';
      cy.get(action).click();
      cy.viewport(to, 720);
      cy.get(
        to === 375
          ? 'ul[aria-label="Patients"]'
          : 'table[aria-label="Patients"]',
      ).should("exist");
      cy.get('[role="dialog"] input').first().clear().type("Stone");
      cy.contains("button", "Cancel").click();
      cy.contains("button", "Discard changes").click();
      cy.get(action).should("have.focus");
    });
  }
});
