function isNonBlankString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const fieldRules = {
  title: { required: true, test: isNonBlankString, message: 'title must be a non-empty string' },
  city: { required: true, test: isNonBlankString, message: 'city must be a non-empty string' },
  date: { required: true, test: isCalendarDate, message: 'date must be a valid date in YYYY-MM-DD format' },
  capacity: {
    required: false,
    test: value => Number.isInteger(value) && value > 0,
    message: 'capacity must be a positive integer',
  },
};

export function validateEvent(body, { partial = false } = {}) {
  const fields = {};
  const errors = [];

  for (const [name, rule] of Object.entries(fieldRules)) {
    if (!Object.hasOwn(body, name)) {
      if (rule.required && !partial) errors.push(`${name} is required`);
    } else if (!rule.test(body[name])) {
      errors.push(rule.message);
    } else {
      fields[name] = body[name];
    }
  }

  return { fields, errors };
}
