const ORIGINAL = {
  id: 1,
  familyName: "Vale",
  givenName: "Alex",
  sex: "M",
  birthDate: "1985-03-15T00:00:00",
  parameters: [{ value: 0, alarm: true }],
};
const UPDATED = { ...ORIGINAL, familyName: "Stone", sex: "F" };

describe("Patient editing", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/patients", { body: [ORIGINAL] }).as("list");
    cy.intercept("PATCH", "/api/**", { statusCode: 500 }).as("unexpected");
    cy.visit("/");
    cy.wait("@list");
  });
  afterEach(() => {
    cy.get("@unexpected.all").should("have.length", 0);
  });
  it("returns focus to the grid when the edited row leaves the filter", () => {
    cy.get('input[type="search"]').type("vale");
    cy.get('button[aria-label="View details for Alex Vale"]').click();
    cy.get('[role="dialog"] input').first().clear().type("Stone");
    const updated = { ...ORIGINAL, familyName: "Stone" };
    cy.intercept("PATCH", "/api/patients/1", { body: updated });
    cy.intercept("GET", "/api/patients", { body: [updated] });
    cy.contains("button", "Save changes").click();
    cy.contains("No matching patients").should("be.visible");
    cy.get('[role="group"][aria-label="Patients"]').should("have.focus");
  });
  it("validates changed names, saves once and preserves active controls", () => {
    cy.intercept("PATCH", "/api/patients/1", { delay: 700, body: UPDATED }).as(
      "save",
    );
    cy.get('input[type="search"]').type("alex");
    cy.contains("button", "Parameters").click();
    cy.get('button[aria-label="View details for Alex Vale"]').click();
    cy.contains("button", "Save changes").should("be.disabled");
    cy.get('[role="dialog"] input').first().clear().type("  ");
    cy.contains("Enter a name.").should("be.visible");
    cy.contains("button", "Save changes").should("be.disabled");
    cy.get('[role="dialog"] input').first().clear().type("Stone");
    cy.contains("label", "Female").click();
    cy.intercept("GET", "/api/patients", {
      body: [{ ...UPDATED, parameters: [] }],
    }).as("refresh");
    cy.contains("button", "Save changes").click();
    cy.contains("button", "Saving").should("be.disabled");
    cy.contains("button", "Cancel").should("be.disabled");
    cy.wait("@save").its("request.body").should("deep.equal", {
      familyName: "Stone",
      sex: "F",
    });
    cy.wait("@refresh");
    cy.contains("Changes saved.").should("be.visible");
    cy.get('[role="dialog"]').should("not.exist");
    cy.contains("tr", "Stone")
      .should("contain", "Female")
      .and("contain", "None");
    cy.get('input[type="search"]').should("have.value", "alex");
    cy.contains("th", "Parameters").should(
      "have.attr",
      "aria-sort",
      "ascending",
    );
    cy.get("@save.all").should("have.length", 1);
  });
  it("retains edits after failure and retries only on request", () => {
    cy.intercept("PATCH", "/api/patients/1", {
      body: { ...ORIGINAL, familyName: "Stone" },
    }).as("retry");
    cy.intercept(
      { method: "PATCH", url: "/api/patients/1", times: 1 },
      { statusCode: 502 },
    ).as("failure");
    cy.get('button[aria-label="View details for Alex Vale"]').click();
    cy.get('[role="dialog"] input').first().clear().type("Stone");
    cy.contains("button", "Save changes").click();
    cy.wait("@failure");
    cy.contains("Could not confirm the save.").should("be.visible");
    cy.get('[role="dialog"] input').first().should("have.value", "Stone");
    cy.get("@retry.all").should("have.length", 0);
    cy.intercept("GET", "/api/patients", { statusCode: 502 });
    cy.contains("button", "Save changes").click();
    cy.wait("@retry");
    cy.contains("Unable to refresh patients").should("be.visible");
    cy.contains("td", "Stone").should("be.visible");
    cy.intercept("GET", "/api/patients", {
      body: [{ ...ORIGINAL, familyName: "Stone" }],
    });
    cy.contains("button", "Retry refresh").click();
    cy.contains("Unable to refresh patients").should("not.exist");
    cy.get("@retry.all").should("have.length", 1);
  });
  it("keeps a draft but blocks writes when a refreshed list loses the patient", () => {
    cy.get('button[aria-label="View details for Alex Vale"]').click();
    cy.get('[role="dialog"] input').first().clear().type("Stone");
    cy.intercept("GET", "/api/patients", { body: [] }).as("removed");
    cy.document().trigger("visibilitychange");
    cy.wait("@removed");
    cy.contains("no longer available").should("be.visible");
    cy.contains("button", "Save changes").should("be.disabled");
    cy.get('[role="dialog"] input')
      .first()
      .should("have.value", "Stone")
      .type("{enter}");
    cy.contains("button", "Cancel").click();
    cy.contains("button", "Discard changes").click();
    cy.get('[role="dialog"]').should("not.exist");
  });

  it("prevents a second write after a missing patient response", () => {
    cy.intercept("PATCH", "/api/patients/1", { statusCode: 404 }).as("missing");
    cy.get('button[aria-label="View details for Alex Vale"]').click();
    cy.get('[role="dialog"] input').first().clear().type("Stone");
    cy.contains("button", "Save changes").click();
    cy.wait("@missing");
    cy.contains("no longer available").should("be.visible");
    cy.contains("button", "Save changes").should("be.disabled");
    cy.get('[role="dialog"] input')
      .first()
      .should("have.value", "Stone")
      .type("{enter}");
    cy.get("@missing.all").should("have.length", 1);
  });
});
