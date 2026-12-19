// Syntax colors for TextMate grammars.
//
// Roles, as in the NOTT palette spec:
//   rose     keywords, storage and control flow; template braces
//   emerald  functions and methods
//   blue     classes, types and interfaces; links
//   cyan     built-ins and primitive types, regex, escapes, tags and attributes
//   yellow   strings
//   orange   numbers, booleans and null; parameters in italic
//   violet   this, self and super, named constants and generics, in italic
//   comment  comments, in italic
//   red      errors, invalid code and deletions
//   fg       variables, properties, punctuation and anything without a rule
//
// Each rule names a role, a font style and its scopes. Rules are grouped by
// role, then by language where a grammar needs a correction. A more specific
// scope wins over a shorter one, so the language groups refine the role groups.

const ITALIC = 'italic';
const PLAIN = '';

const rules = [
  // Comments
  ['Comments', 'comment', ITALIC, [
    'comment',
    'punctuation.definition.comment',
    'comment keyword',
    'comment storage',
    'comment entity.name.type',
    'comment variable',
    'comment punctuation',
    'comment support',
    'comment markup',
    'comment storage.type.class',
    'comment variable.other',
    'comment entity.name.type.instance',
    'comment punctuation.definition.block',
    'comment punctuation.definition.bracket',
    'string.quoted.docstring',
    'string.quoted.docstring punctuation.definition.string',
  ]],

  // Keywords, storage and control flow
  ['Keywords', 'rose', PLAIN, [
    'keyword',
    'keyword.control',
    'keyword.other',
    'storage',
    'storage.type',
    'storage.modifier',
    'keyword.operator.new',
    'keyword.operator.expression',
    'keyword.operator.word',
    'keyword.operator.wordlike',
    'keyword.operator.logical.python',
    'keyword.operator.sizeof',
    'keyword.operator.delete',
    'storage.type.function.arrow',
  ]],
  ['Template and interpolation braces', 'rose', PLAIN, [
    'punctuation.definition.template-expression',
    'punctuation.section.embedded',
    'punctuation.section.interpolation',
    'punctuation.definition.interpolation',
    'constant.character.format.placeholder.other.python',
    'punctuation.definition.evaluation',
    'punctuation.definition.subshell',
  ]],

  // Operators and punctuation stay in the text color.
  ['Operators and punctuation', 'fg', PLAIN, [
    'keyword.operator',
    'punctuation',
    'meta.brace',
    'punctuation.separator',
    'punctuation.terminator',
    'punctuation.accessor',
    'punctuation.definition.tag',
    'punctuation.definition.block',
    'punctuation.definition.parameters',
    'punctuation.definition.arguments',
  ]],

  // Variables and properties
  ['Variables and properties', 'fg', PLAIN, [
    'variable',
    'variable.other',
    'variable.other.readwrite',
    'variable.other.object',
    'variable.other.property',
    'variable.other.constant',
    'variable.other.member',
    'variable.other.field',
    'support.variable.property',
    'support.type.property-name',
    'meta.object-literal.key',
    'meta.template.expression',
    'meta.embedded',
    'meta.jsx.children',
  ]],

  // Functions and methods
  ['Functions and methods', 'emerald', PLAIN, [
    'entity.name.function',
    'support.function',
    'variable.function',
    'meta.function-call entity.name.function',
    'meta.function-call.generic',
    'entity.name.function.macro',
    'entity.name.function.decorator',
    'punctuation.definition.decorator',
    'meta.decorator entity.name.function',
    'meta.decorator punctuation.decorator',
    'support.function.magic',
    'meta.function.decorator.python support.type.python',
    'meta.function.decorator.python support.function.builtin.python',
    'entity.name.command',
    'entity.name.function.call',
  ]],

  // Classes, types and interfaces
  ['Types', 'blue', PLAIN, [
    'entity.name.type',
    'entity.name.class',
    'entity.name.type.class',
    'entity.name.type.interface',
    'entity.name.type.enum',
    'entity.name.type.alias',
    'entity.name.type.struct',
    'entity.name.type.trait',
    'entity.other.inherited-class',
    'entity.name.namespace',
    'entity.name.type.namespace',
    'entity.name.type.module',
    'entity.name.scope-resolution',
    'entity.name.package',
    'support.class',
    'support.class.component',
    'new.expr meta.function-call entity.name.function',
    'new.expr entity.name.type',
    'support.type.exception',
  ]],

  // Built-ins and primitive types
  ['Built-in and primitive types', 'cyan', PLAIN, [
    'support.type.primitive',
    'support.type.builtin',
    'support.type.python',
    'support.class.builtin',
    'support.class.promise',
    'support.function.builtin',
    'entity.name.function.support.builtin',
    'support.variable',
    'support.variable.dom',
    'support.variable.object',
    'support.type.object.module',
    'support.constant',
    'storage.type.primitive',
    'storage.type.built-in',
    'storage.type.numeric.go',
    'storage.type.string.go',
    'storage.type.byte.go',
    'storage.type.boolean.go',
    'storage.type.error.go',
    'storage.type.rune.go',
    'storage.type.uintptr.go',
    'entity.name.type.primitive',
    'entity.name.type.numeric',
  ]],

  // Strings
  ['Strings', 'yellow', PLAIN, [
    'string',
    'punctuation.definition.string',
    'string.template',
    'string.unquoted',
    'storage.type.string.python',
    'markup.inline.raw',
    'markup.raw',
  ]],

  // Regular expressions, escapes and placeholders
  ['Regular expressions', 'cyan', PLAIN, [
    'string.regexp',
    'string.regexp punctuation.definition.string',
    'constant.other.character-class',
    'constant.character.character-class',
    'punctuation.definition.character-class',
    'constant.other.character-class.set',
    'constant.other.set.regexp',
    'punctuation.character.set.begin.regexp',
    'punctuation.character.set.end.regexp',
  ]],
  ['Regular expression operators', 'rose', PLAIN, [
    'keyword.operator.quantifier.regexp',
    'keyword.operator.or.regexp',
    'keyword.operator.negation.regexp',
    'keyword.control.anchor.regexp',
    'punctuation.definition.group.assertion.regexp',
    'meta.assertion.look-ahead.regexp',
    'meta.assertion.negative-look-ahead.regexp',
    'meta.assertion.look-behind.regexp',
    'meta.assertion.negative-look-behind.regexp',
  ]],
  ['Regular expression groups', 'fg', PLAIN, [
    'punctuation.definition.group.regexp',
    'punctuation.definition.group.no-capture.regexp',
  ]],
  ['Back-references', 'violet', ITALIC, [
    'keyword.other.back-reference.regexp',
    'constant.other.back-reference',
  ]],
  ['Escapes and placeholders', 'cyan', PLAIN, [
    'constant.character.escape',
    'constant.character.string.escape',
    'constant.other.placeholder',
    'constant.character.format.placeholder',
    'constant.character.entity',
    'punctuation.definition.entity.html',
  ]],

  // Tags and attributes
  ['Tags', 'cyan', PLAIN, [
    'entity.name.tag',
    'entity.name.tag.css',
  ]],
  ['Attributes', 'cyan', PLAIN, [
    'entity.other.attribute-name',
    'entity.other.attribute-name.pseudo-class',
    'entity.other.attribute-name.pseudo-element',
  ]],
  ['Document type', 'rose', PLAIN, [
    'meta.tag.metadata.doctype entity.name.tag',
    'meta.tag.metadata.doctype entity.other.attribute-name',
    'meta.tag.sgml.doctype',
    'meta.tag.sgml.doctype entity.name.tag',
  ]],

  // Numbers, booleans and null
  ['Numbers and constants', 'orange', PLAIN, [
    'constant.numeric',
    'constant.language',
    'constant.language.boolean',
    'constant.language.null',
    'constant.language.undefined',
    'keyword.other.unit',
    'constant.other.color',
    'constant.other.color punctuation.definition.constant',
    'support.constant.color',
  ]],

  // Parameters
  ['Parameters', 'orange', ITALIC, [
    'variable.parameter',
    'variable.parameter.function-call',
    'meta.function.parameters variable.other.readwrite',
    'variable.parameter.positional',
  ]],

  // this, self and super; named constants; generics
  ['Language variables', 'violet', ITALIC, [
    'variable.language',
    'variable.language.this',
    'variable.language.self',
    'variable.language.super',
    'variable.language.special',
    'variable.parameter.function.language.special.self',
    'variable.parameter.function.language.special.cls',
    'variable.other.special',
  ]],
  ['Named constants', 'violet', ITALIC, [
    'constant.other',
    'constant.other.caps',
    'variable.other.enummember',
    'entity.name.constant',
    'support.constant.math',
    'variable.other.constant.go',
  ]],
  ['Generics and lifetimes', 'violet', ITALIC, [
    'entity.name.type.parameter',
    'storage.modifier.lifetime',
    'entity.name.type.lifetime',
    'punctuation.definition.lifetime',
  ]],

  // Errors, invalid code and deletions
  ['Invalid', 'red', PLAIN, ['invalid', 'invalid.illegal']],
  ['Deprecated', 'red', 'strikethrough', ['invalid.deprecated']],

  // Diff
  ['Inserted', 'emerald', PLAIN, ['markup.inserted', 'punctuation.definition.inserted', 'meta.diff.header.to-file', 'punctuation.definition.to-file']],
  ['Deleted', 'red', PLAIN, ['markup.deleted', 'punctuation.definition.deleted', 'meta.diff.header.from-file', 'punctuation.definition.from-file']],
  ['Changed', 'blue', PLAIN, ['markup.changed', 'punctuation.definition.changed']],
  ['Diff ranges', 'cyan', PLAIN, ['meta.diff.range', 'punctuation.definition.range.diff']],
  ['Diff headers', 'comment', PLAIN, ['meta.diff.header', 'meta.diff.index', 'meta.separator.diff']],

  // Markup
  ['Headings', 'rose', 'bold', [
    'markup.heading',
    'markup.heading entity.name',
    'entity.name.section',
    'punctuation.definition.heading',
  ]],
  ['Bold', 'fg', 'bold', ['markup.bold']],
  ['Italic', 'fg', ITALIC, ['markup.italic']],
  ['Bold italic', 'fg', 'bold italic', ['markup.bold markup.italic', 'markup.italic markup.bold']],
  ['Strikethrough', 'fg', 'strikethrough', ['markup.strikethrough']],
  ['Quotes', 'comment', ITALIC, ['markup.quote']],
  ['Quote and list markers', 'rose', PLAIN, [
    'punctuation.definition.quote.begin.markdown',
    'punctuation.definition.list.begin.markdown',
    'beginning.punctuation.definition.list.markdown',
    'beginning.punctuation.definition.quote.markdown',
  ]],
  ['Link text', 'blue', PLAIN, [
    'string.other.link.title',
    'string.other.link.description',
    'constant.other.reference.link',
    'markup.underline.link.image',
  ]],
  ['Link addresses', 'comment', 'underline', ['markup.underline.link']],
  ['Code fences', 'comment', PLAIN, [
    'punctuation.definition.markdown',
    'fenced_code.block.language',
    'markup.fenced_code.block.markdown punctuation',
    'meta.separator.markdown',
    'meta.separator',
  ]],
  ['Fenced code', 'fg', PLAIN, ['markup.fenced_code.block']],

  // CSS
  ['CSS class and id selectors', 'blue', PLAIN, [
    'entity.other.attribute-name.class.css',
    'entity.other.attribute-name.id.css',
    'entity.other.attribute-name.class',
    'entity.other.attribute-name.id.css punctuation.definition.entity',
    'entity.other.attribute-name.class punctuation.definition.entity',
    'entity.other.attribute-name.class.css punctuation.definition.entity.css',
  ]],
  ['CSS at-rules and important', 'rose', PLAIN, [
    'keyword.control.at-rule',
    'punctuation.definition.keyword.css',
    'keyword.other.important',
  ]],
  ['CSS variables', 'fg', PLAIN, ['variable.css', 'variable.argument.css', 'variable.scss', 'variable.other.less']],
  ['CSS wildcard', 'rose', PLAIN, ['entity.name.tag.wildcard']],

  // Data formats
  ['YAML keys', 'fg', PLAIN, ['entity.name.tag.yaml', 'entity.name.tag.toml', 'support.type.property-name.toml']],
  ['YAML anchors and aliases', 'violet', ITALIC, [
    'entity.name.type.anchor.yaml',
    'variable.other.alias.yaml',
    'punctuation.definition.anchor.yaml',
    'punctuation.definition.alias.yaml',
  ]],
  ['YAML markers', 'rose', PLAIN, [
    'entity.other.document.begin.yaml',
    'entity.other.document.end.yaml',
    'punctuation.definition.block.sequence.item.yaml',
    'keyword.control.flow.block-scalar',
  ]],
  ['YAML tags', 'cyan', PLAIN, ['storage.type.tag-handle.yaml']],

  // Languages
  ['Python decorators', 'emerald', PLAIN, ['meta.function.decorator.python']],
  ['Shell options', 'orange', PLAIN, ['constant.other.option', 'constant.other.option punctuation']],
  ['Shell variables', 'fg', PLAIN, ['variable.other.normal.shell', 'punctuation.definition.variable.shell']],
  ['Rust attributes', 'cyan', PLAIN, [
    'meta.attribute.rust',
    'meta.attribute.rust punctuation',
    'meta.attribute.rust entity.name',
  ]],
  ['Rust self type', 'violet', ITALIC, ['entity.name.type.self.rust', 'storage.type.self.rust']],
];

export default function syntax(c) {
  return rules.map(([name, role, fontStyle, scope]) => {
    const foreground = c[role];
    if (!foreground) throw new Error(`Unknown role "${role}" in rule "${name}"`);
    return { name, scope, settings: { foreground, fontStyle } };
  });
}

export const roles = [...new Set(rules.map((r) => r[1]))];
