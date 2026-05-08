export const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, meta = null) => {
  const response = {
    success: true,
    data,
    message,
  };
  if (meta) {
    response.meta = meta;
  }
  res.status(statusCode).json(response);
};

export const sendError = (res, code = 'INTERNAL_ERROR', message = 'Internal Server Error', statusCode = 500, details = null) => {
  const response = {
    success: false,
    error: {
      code,
      message,
    },
  };
  if (details) {
    response.error.details = details;
  }
  res.status(statusCode).json(response);
};
