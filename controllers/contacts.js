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
      return res.status(409).json({ message: e.message })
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

// GET /v1/contacts
const index = (req, res) => {
  try {
    let contacts = ContactModel.index()

    // 1. Filtering (Headers only)
    const filterBy = req.get("X-Filter-By")
    const filterOp = req.get("X-Filter-Operator")
    const filterVal = req.get("X-Filter-Value")

    if (filterBy && filterVal) {
      contacts = filterContacts(contacts, filterBy, filterVal, filterOp)
    }

    // 2. Sorting & Pagination (Query parameters)
    const { sort, direction, page, limit } = req.query

    if (sort) {
      contacts = sortContacts(contacts, sort, direction)
    }

    // 3. Pagination (Always last)
    const pager = new Pager(contacts, page, limit)
    res.set("X-Page-Next", pager.next())
    res.set("X-Page-Prev", pager.prev())

    return res.status(200).json(pager.results())
  } catch (e) {
    return handleError(res, e)
  }
}

// GET /v1/contacts/:id
const show = (req, res) => {
  try {
    const contact = ContactModel.show(req.params.id)
    return res.status(200).json(contact)
  } catch (e) {
    return handleError(res, e)
  }
}

// POST /v1/contacts
const create = (req, res) => {
  try {
    const newContact = ContactModel.create(req.body)
    return res.status(201).json(newContact)
  } catch (e) {
    return handleError(res, e)
  }
}

// PUT /v1/contacts/:id
const update = (req, res) => {
  try {
    ContactModel.update(req.params.id, req.body)
    return res.status(303).redirect(`/v1/contacts/${req.params.id}`)
  } catch (e) {
    return handleError(res, e)
  }
}

// DELETE /v1/contacts/:id
const remove = (req, res) => {
  try {
    ContactModel.delete(req.params.id)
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