// Load in Express framework
const express = require(`express`)

// Load in our controller/action instances
const { index } = require(`../controllers/contacts.js`)

// Create a new Router instance and call it "router"
const router = new express.Router()

// RESTful resource mappings
router.get(`/contacts`, index)
router.get(`/contacts/:id`, (req, res) => {
  res.send(`Show a single contact#show`)
})
router.post(`/contacts`, (req, res) => {
  res.send(`Create a new contact#create`)
})
router.put(`/contacts/:id`, (req, res) => {
  res.send(`Update an existing contact#update`)
})
router.delete(`/contacts/:id`, (req, res) => {
  res.send(`Delete an existing contact#destroy`)
})

// Export all controller/action instances
module.exports = { index }

// Export the router instance
module.exports = router