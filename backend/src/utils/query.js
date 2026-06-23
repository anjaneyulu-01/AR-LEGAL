/**
 * Parse common list query params: pagination, sorting.
 * Returns { page, limit, skip, sort } with safe defaults & caps.
 */
export const parseListQuery = (query, { defaultSort = '-createdAt', maxLimit = 100 } = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), maxLimit);
  const skip = (page - 1) * limit;
  const sort = query.sort || defaultSort;
  return { page, limit, skip, sort };
};

/** Build a paginated meta object for the response envelope. */
export const buildMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 1,
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});
