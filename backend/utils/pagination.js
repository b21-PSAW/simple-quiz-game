const parsePaginationQuery = (query = {}) => {
  const page = Number.parseInt(query.page ?? '1', 10)
  const pageSize = Number.parseInt(query.pageSize ?? '10', 10)

  if (!Number.isInteger(page) || page < 1) {
    return { error: 'page must be a positive integer' }
  }

  if (!Number.isInteger(pageSize) || pageSize < 1) {
    return { error: 'pageSize must be a positive integer' }
  }

  if (pageSize > 100) {
    return { error: 'pageSize cannot be greater than 100' }
  }

  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize
  }
}

const buildPaginationMeta = ({ page, pageSize, total }) => {
  const totalPages = Math.ceil(total / pageSize) || 1
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1
  }
}

module.exports = {
  parsePaginationQuery,
  buildPaginationMeta
}
