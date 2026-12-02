// The frame of an interactive diagram without a framework (2026-12-01): the same as DiagramFigure (figure.tsx) for a
// plain page, a qdrant.tech Hugo island or a deck. A row of choices above (one of a few: a mode, a step, a setting),
// the drawing (a canvas that fills a box of the given height), and a status line under it that says in words what the
// drawing shows, read out to screen readers and keeping its lines so the page never jumps. Styled by diagrams.css
// (.qd-diagram-figure). Returns the canvas to run a scene on, and setters for the choice and the status.

export type FigureOptions = {
  // What the drawing shows, for screen readers.
  label: string
  title?: string
  choices?: { value: string; label: string }[]
  value?: string
  onChange?: (value: string) => void
  status?: string
  statusLines?: 1 | 2 | 3
  // The drawing's height in px; it takes the figure's width.
  height?: number
  // The family: indigo by default, or a supporting color.
  tone?: string
}

export function mountFigure(host: HTMLElement, o: FigureOptions) {
  const doc = host.ownerDocument
  const el = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    cls: string,
    parent: Element
  ) => {
    const node = doc.createElement(tag)
    node.className = cls
    parent.appendChild(node)
    return node
  }
  const figure = el("figure", "qd-diagram-figure", host)
  figure.setAttribute("data-diagram", "")
  if (o.tone) figure.setAttribute("data-diagram-tone", o.tone)
  if (o.title) el("p", "qd-diagram-figure__title", figure).textContent = o.title

  let value = o.value ?? o.choices?.[0]?.value
  const buttons: HTMLButtonElement[] = []
  if (o.choices?.length) {
    const row = el("div", "qd-diagram-figure__choices", figure)
    row.setAttribute("role", "group")
    row.setAttribute("aria-label", `${o.label}: choose`)
    for (const c of o.choices) {
      const b = el("button", "qd-diagram-figure__choice", row)
      b.type = "button"
      b.textContent = c.label
      b.dataset.value = c.value
      b.addEventListener("click", () => {
        setValue(c.value)
        o.onChange?.(c.value)
      })
      buttons.push(b)
    }
  }
  const stage = el("div", "qd-diagram-figure__stage", figure)
  stage.setAttribute("role", "img")
  stage.setAttribute("aria-label", o.label)
  stage.style.height = `${o.height ?? 320}px`
  const canvas = el("canvas", "qd-diagram-figure__canvas", stage)
  canvas.setAttribute("aria-hidden", "true")

  const statusLine = el("p", "qd-diagram-figure__status", figure)
  statusLine.setAttribute("aria-live", "polite")
  statusLine.style.minHeight = `calc(${o.statusLines ?? 2} * 1.5em)`
  if (o.status) statusLine.textContent = o.status

  function setValue(next: string) {
    value = next
    for (const b of buttons)
      b.setAttribute("aria-pressed", String(b.dataset.value === value))
  }
  if (value !== undefined) setValue(value)

  return {
    figure,
    canvas,
    get value() {
      return value
    },
    setValue,
    setStatus: (text: string) => {
      statusLine.textContent = text
    },
    remove: () => figure.remove(),
  }
}
