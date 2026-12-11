// Load in Express framework
const express = require(`express`)

// Load in our controller/action instances
const { 
  index,
  show,
  create,
  update,
  remove
} = require(`../controllers/contacts.js`)

// Create a new Router instance and call it "router"
const router = new express.Router()

// RESTful resource mappings
router.get(`/contacts`, index)
router.get(`/contacts/:id`, show)
router.post(`/contacts`, create)
router.put(`/contacts/:id`, update)
router.delete(`/contacts/:id`, remove)

// Export the router instance
module.exports = router