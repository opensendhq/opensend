# Accessibility

OpenSend should work for everyone who sends email with it. This page says what we do for that,
where it falls short, and how to tell us when something is in your way. The same statement is on
the site at https://opensend.sh/accessibility, and the two change together.

## What we do

- **Keyboard.** The dashboard works without a pointer. The main action of each page has a key,
  shown beside it, and Enter submits every form.
- **Components.** Menus, dialogs, tabs and the other controls are built on Radix primitives,
  which manage focus and carry the roles and names a screen reader reads.
- **Labels.** A button that shows only an icon has a name, a picture has a description, and a
  refused field says what is wrong and names the field.
- **Motion.** The dashboard and the site follow your system's setting for reduced motion, and
  animations can be turned off in your settings.
- **Themes.** Light and dark, following your system or your own choice.

## Where it runs

The dashboard is a web app for a current desktop or mobile browser. The product is in English.

## Known limits

- It has not had an independent audit, and we claim no level of WCAG.
- Not every screen has been tested with a screen reader. The email editor and the charts are the
  parts most likely to fall short.
- An email you send is only as accessible as its design. The editor does not check contrast or a
  missing picture description for you.

## Tell us

Write to support@opensend.sh or open an issue. Say which page, which browser and assistive
technology, and what you were trying to do. A barrier is a bug, and we treat it as one.
