export const serializeInlineJson = (value: unknown) => {
  const serialized = JSON.stringify(value);

  if (serialized === undefined) {
    return 'null';
  }

  // Escape characters that can affect inline scripts, especially a literal </script>.
  return serialized.replace(/[<>&\u2028\u2029]/g, character => {
    switch (character) {
      case '<':
        return '\\u003c';
      case '>':
        return '\\u003e';
      case '&':
        return '\\u0026';
      case '\u2028':
        return '\\u2028';
      default:
        return '\\u2029';
    }
  });
};
