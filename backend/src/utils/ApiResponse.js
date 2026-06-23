/** Uniform success envelope so the frontend can rely on a consistent shape. */
export const ok = (res, data = null, message = 'Success', meta = undefined) =>
  res.status(200).json({ success: true, message, data, ...(meta && { meta }) });

export const created = (res, data = null, message = 'Created') =>
  res.status(201).json({ success: true, message, data });

export const noContent = (res) => res.status(204).send();
