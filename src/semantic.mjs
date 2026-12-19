// Semantic token colors, used when a language server reports token types.
// They follow the same roles as syntax.mjs, so a file looks the same with and
// without a language server.
//
// TypeScript marks every const variable as readonly, so readonly variables stay
// in the text color; only languages whose servers mark real constants this way
// (Go and Python) get the constant violet.

export default function semantic(c) {
  const style = (foreground, fontStyle) => (fontStyle === undefined ? foreground : { foreground, fontStyle });
  const italic = (foreground) => style(foreground, 'italic');
  const plain = (foreground) => style(foreground, '');

  return {
    // Types
    class: plain(c.blue),
    interface: plain(c.blue),
    enum: plain(c.blue),
    struct: plain(c.blue),
    type: plain(c.blue),
    namespace: plain(c.blue),
    typeAlias: plain(c.blue),
    'class.defaultLibrary': plain(c.cyan),
    'interface.defaultLibrary': plain(c.cyan),
    'type.defaultLibrary': plain(c.cyan),
    'struct.defaultLibrary': plain(c.cyan),
    builtinType: plain(c.cyan),
    typeParameter: italic(c.violet),

    // Functions
    function: plain(c.emerald),
    method: plain(c.emerald),
    macro: plain(c.emerald),
    decorator: plain(c.emerald),
    'function.defaultLibrary': plain(c.cyan),
    'method.defaultLibrary': plain(c.emerald),

    // Values
    parameter: italic(c.orange),
    variable: plain(c.fg),
    'variable.readonly': plain(c.fg),
    'variable.readonly:go': italic(c.violet),
    'variable.readonly:python': italic(c.violet),
    'variable.constant': italic(c.violet),
    'variable.defaultLibrary': plain(c.cyan),
    'variable.readonly.defaultLibrary': plain(c.cyan),
    property: plain(c.fg),
    'property.readonly.defaultLibrary': italic(c.violet),
    enumMember: italic(c.violet),
    event: plain(c.fg),
    label: plain(c.fg),

    // Language
    keyword: plain(c.rose),
    modifier: plain(c.rose),
    selfKeyword: italic(c.violet),
    selfTypeKeyword: italic(c.violet),
    lifetime: italic(c.violet),
    constParameter: italic(c.violet),

    // Literals
    string: plain(c.yellow),
    number: plain(c.orange),
    boolean: plain(c.orange),
    regexp: plain(c.cyan),
    escapeSequence: plain(c.cyan),
    formatSpecifier: plain(c.cyan),
    comment: italic(c.comment),
    operator: plain(c.fg),

    // Rust attributes
    attribute: plain(c.cyan),
    builtinAttribute: plain(c.cyan),
    derive: plain(c.cyan),

    // Diagnostics
    '*.deprecated': { strikethrough: true },
  };
}
