describe('Expense Tracker', () => {
  it('opens on the expenses tab', () => {
    cy.visit('/')
    cy.contains('Total spent')
  })
})
