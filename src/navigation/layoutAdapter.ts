import type { FocusableComponent } from '@noriginmedia/norigin-spatial-navigation'

interface Point {
  left: number
  top: number
}

const PAGE: Point = { left: 0, top: 0 }
const origins = new Map<Element, Point>()

function originInside(container: Element | null): Point {
  if (!(container instanceof HTMLElement)) return PAGE
  const known = origins.get(container)
  if (known) return known

  const outer = originInside(container.offsetParent)
  const origin = {
    left: outer.left + container.offsetLeft - container.scrollLeft,
    top: outer.top + container.offsetTop - container.scrollTop,
  }
  origins.set(container, origin)
  return origin
}

function positionOf(node: HTMLElement): Point {
  const origin = originInside(node.offsetParent)
  return { left: origin.left + node.offsetLeft, top: origin.top + node.offsetTop }
}

function measure(node: HTMLElement) {
  if (!origins.size) queueMicrotask(() => origins.clear())
  const { left, top } = positionOf(node)
  const parent = node.parentElement ? positionOf(node.parentElement) : PAGE
  const { offsetWidth: width, offsetHeight: height } = node
  return { x: left - parent.left, y: top - parent.top, left, top, width, height, right: left + width, bottom: top + height, node }
}

export const layoutAdapter = {
  async measureLayout({ node }: FocusableComponent) {
    await Promise.resolve()
    return node ? measure(node) : { x: 0, y: 0, left: 0, top: 0, width: 0, height: 0, right: 0, bottom: 0, node }
  },
}
