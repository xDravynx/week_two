const {
  ContactModel,
  Pager,
  sortContacts,
  filterContacts
} = require("@jworkman-fs/asl")

// Shared error handler for @jworkman-fs/asl exceptions
const handleError = (res, e) => {
  switch (e.name) {
    case "ContactNotFoundError":
      return res.status(404).json({ message: e.message })
    case "DuplicateContactResourceError":
      return res.status(409).json({ message: e.message }) // Check Swagger if 400 is expected instead
    case "InvalidContactError":
    case "InvalidContactFieldError":
    case "InvalidContactSchemaError":
    case "InvalidEnumError":
    case "PagerOutOfRangeError":
    case "PagerLimitExceededError":
      return res.status(400).json({ message: e.message })
    default:
      return res.status(500).json({ message: e.message || "Internal Server Error" })
  }
}

// GET /contacts
const index = (req, res) => {
  try {
    let contacts = ContactModel.index()

    // 1. Filtering (Headers only)
    const filterBy = req.get("X-Filter-By")
    const filterOp = req.get("X-Filter-Operator")
    const filterVal = req.get("X-Filter-Value")

    if (filterBy && filterVal) {
      contacts = filterContacts(contacts, filterBy, filterOp, filterVal)
    }

    // 2. Sorting (Query parameters)
    const { sort, direction, page, size } = req.query

    if (sort) {
      contacts = sortContacts(contacts, sort, direction)
    }

    // 3. Pagination (Always last)
    const pager = new Pager(contacts, page, size)
    res.set("X-Page-Next", pager.next())
    res.set("X-Page-Prev", pager.prev())

    return res.status(200).json(pager.results())
  } catch (e) {
    return handleError(res, e)
  }
}

// GET /contacts/:id
const show = (req, res) => {
  try {
    const contact = ContactModel.show(req.params.id)
    return res.status(200).json(contact)
  } catch (e) {
    return handleError(res, e)
  }
}

// POST /contacts
const create = (req, res) => {
  try {
    const newContact = ContactModel.create(req.body)
    // Check your Swagger POST /contacts section:
    // If it expects 201 with the created resource:
    return res.status(201).json(newContact)
    
    // Note: If Swagger specifies a 303 redirect like PUT does, use:
    // return res.status(303).redirect(`/contacts/${newContact.id}`)
  } catch (e) {
    return handleError(res, e)
  }
}

// PUT /contacts/:id
const update = (req, res) => {
  try {
    // Note: Fixes the `res.body` typo in the assignment doc to `req.body`
    ContactModel.update(req.params.id, req.body)

    // Matches the assignment's error-handling snippet using 303 See Other
    return res.status(303).redirect(`/contacts/${req.params.id}`)
  } catch (e) {
    return handleError(res, e)
  }
}

// DELETE /contacts/:id
const remove = (req, res) => {
  try {
    ContactModel.delete(req.params.id)
    // Standard RESTful delete returns 204 No Content (or 200 if Swagger specifies a JSON body)
    return res.status(204).send()
  } catch (e) {
    return handleError(res, e)
  }
}

module.exports = {
  index,
  show,
  create,
  update,
  remove
}