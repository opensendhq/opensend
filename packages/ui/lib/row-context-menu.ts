export const selectionInside = (row: Element) => {
  const selection = window.getSelection()
  if (!selection || selection.isCollapsed || !selection.toString().trim()) return false
  return row.contains(selection.anchorNode) || row.contains(selection.focusNode)
}
