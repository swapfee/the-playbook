import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./BranchedMenu.css";

export interface BranchedMenuChild {
  value: string;
  label: string;
  slideId?: string;
  disabled?: boolean;
  status?: string;
  /** Subsection label that groups the nested rows following it. */
  group?: boolean;
  /** Allow this subsection to collapse its nested rows. */
  collapsible?: boolean;
  /** Lesson that belongs to the preceding group; drawn with a longer branch. */
  nested?: boolean;
}

export interface BranchedMenuItem {
  label: string;
  value?: string;
  children?: BranchedMenuChild[];
}

interface BranchedMenuProps {
  items: BranchedMenuItem[];
  defaultOpen?: number;
  activeValue?: string;
  onSelect?: (value: string, item: BranchedMenuChild) => void;
  onToggle?: (index: number, open: boolean) => void;
  color?: string;
  accentColor?: string;
  lineColor?: string;
  width?: number;
  rowHeight?: number;
  indent?: number;
  trunk?: number;
  radius?: number;
  lineWidth?: number;
  fontSize?: number;
  drawDuration?: number;
  foldDuration?: number;
  className?: string;
  visible?: boolean;
}

const PAD = 6;
const MARK = 18;

export default function BranchedMenu({
  items,
  defaultOpen = 0,
  activeValue = "",
  onSelect,
  onToggle,
  color = "#d4d4d4",
  accentColor = "#ffffff",
  lineColor = "#404040",
  width = 900,
  rowHeight = 44,
  indent = 56,
  trunk = 16,
  radius = 10,
  lineWidth = 1.5,
  fontSize = 24,
  drawDuration = 400,
  foldDuration = 300,
  className = "",
  visible = true,
}: BranchedMenuProps) {
  const [openSection, setOpenSection] = useState(defaultOpen);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const navRef = useRef<HTMLElement>(null);
  const heads = useRef<Array<HTMLButtonElement | null>>([]);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const markerRef = useRef<HTMLSpanElement>(null);
  const latest = useRef({ onSelect, onToggle });
  latest.current = { onSelect, onToggle };

  const activeSection = items.findIndex((item) =>
    item.children?.some((child) => child.value === activeValue),
  );
  const markerShown = activeSection >= 0 && openSection === activeSection;

  useEffect(() => {
    if (activeSection >= 0) setOpenSection(activeSection);
  }, [activeSection]);

  useEffect(() => {
    if (!activeValue) return;

    for (const item of items) {
      const children = item.children ?? [];
      const activeIndex = children.findIndex((child) => child.value === activeValue);
      if (activeIndex < 0) continue;

      for (let index = activeIndex - 1; index >= 0; index -= 1) {
        const group = children[index];
        if (!group.group) continue;
        if (group.collapsible) {
          setCollapsedGroups((current) => ({ ...current, [group.value]: false }));
        }
        break;
      }
      return;
    }
  }, [activeValue, items]);

  useEffect(() => {
    if (!visible || !activeValue || openSection !== activeSection) return;
    const item = itemRefs.current[activeValue];
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    item?.scrollIntoView({
      block: "nearest",
      behavior: reduce ? "auto" : "smooth",
    });
  }, [activeSection, activeValue, openSection, visible]);

  useLayoutEffect(() => {
    const place = (glide: boolean) => {
      const marker = markerRef.current;
      const heading = heads.current[activeSection];
      if (!marker) return;
      const visible = markerShown && heading;
      if (!glide) marker.style.transition = "none";
      if (visible) marker.style.top = `${heading.offsetTop + (heading.offsetHeight - MARK) / 2}px`;
      marker.toggleAttribute("data-on", Boolean(visible));
      if (!glide) {
        void marker.offsetHeight;
        marker.style.transition = "";
      }
    };

    place(true);
    let first = true;
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false;
        return;
      }
      place(false);
    });
    if (navRef.current) observer.observe(navRef.current);
    return () => observer.disconnect();
  }, [activeSection, markerShown, items, fontSize, rowHeight]);

  const toggle = (index: number) => {
    const next = openSection === index ? -1 : index;
    setOpenSection(next);
    latest.current.onToggle?.(index, next === index);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button:not(:disabled):not([tabindex="-1"])',
      ),
    );
    if (!buttons.length) return;

    event.preventDefault();
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    let next = current;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = buttons.length - 1;
    if (event.key === "ArrowDown") next = Math.min(buttons.length - 1, current + 1);
    if (event.key === "ArrowUp") next = Math.max(0, current < 0 ? 0 : current - 1);
    buttons[next]?.focus();
  };

  const radiusValue = Math.min(radius, rowHeight / 2 - 2);
  const nest = Math.round(indent / 2);
  const rowY = (index: number) => PAD + index * rowHeight + rowHeight / 2;
  const endXFor = (nested?: boolean) => indent - 8 + (nested ? nest : 0);
  const branch = (index: number, nested?: boolean) =>
    `M ${trunk} ${rowY(index) - radiusValue} A ${radiusValue} ${radiusValue} 0 0 0 ${trunk + radiusValue} ${rowY(index)} H ${endXFor(nested)}`;
  const reach = (index: number, nested?: boolean) =>
    `M ${trunk} 0 V ${rowY(index) - radiusValue} A ${radiusValue} ${radiusValue} 0 0 0 ${trunk + radiusValue} ${rowY(index)} H ${endXFor(nested)}`;
  const length = (index: number, nested?: boolean) =>
    rowY(index) -
    radiusValue +
    (Math.PI * radiusValue) / 2 +
    (endXFor(nested) - trunk - radiusValue);

  return (
    <nav
      ref={navRef}
      aria-label="Presentation contents"
      className={`branched-menu${className ? ` ${className}` : ""}`}
      onKeyDown={handleKeyDown}
      style={
        {
          "--bm-w": `${width}px`,
          "--bm-ink": color,
          "--bm-accent": accentColor,
          "--bm-line": lineColor,
          "--bm-font": `${fontSize}px`,
          "--bm-row": `${rowHeight}px`,
          "--bm-indent": `${indent}px`,
          "--bm-nest": `${nest}px`,
          "--bm-line-w": lineWidth,
          "--bm-draw": `${drawDuration}ms`,
          "--bm-fold": `${foldDuration}ms`,
        } as React.CSSProperties
      }
    >
      <span ref={markerRef} className="branched-menu__marker" aria-hidden="true" />
      {items.map((item, index) => {
        const children = item.children ?? [];
        const isOpen = openSection === index;
        const visibleChildren = children.filter((child, childIndex) => {
          if (!child.nested) return true;
          for (let index = childIndex - 1; index >= 0; index -= 1) {
            const group = children[index];
            if (!group.group) continue;
            return !group.collapsible || !collapsedGroups[group.value];
          }
          return true;
        });
        const bodyHeight = PAD * 2 + visibleChildren.length * rowHeight;

        return (
          <div
            key={item.value ?? item.label}
            className="branched-menu__section"
            data-open={isOpen ? "" : undefined}
          >
            <button
              ref={(element) => {
                heads.current[index] = element;
              }}
              type="button"
              className="branched-menu__head"
              aria-expanded={isOpen}
              onClick={() => toggle(index)}
            >
              {item.label}
            </button>
            <div className="branched-menu__body">
              <div className="branched-menu__fold">
                <div className="branched-menu__tree" style={{ height: bodyHeight }}>
                  <svg
                    className="branched-menu__lines"
                    width={indent + nest}
                    height={bodyHeight}
                    aria-hidden="true"
                  >
                    <path
                      className="branched-menu__base"
                      d={`M ${trunk} 0 V ${rowY(visibleChildren.length - 1) - radiusValue}`}
                    />
                    {visibleChildren.map((child, childIndex) => (
                      <path
                        key={child.value}
                        className="branched-menu__base"
                        d={branch(childIndex, child.nested)}
                      />
                    ))}
                    {visibleChildren.map((child, childIndex) =>
                      child.group ? null : (
                        <path
                          key={child.value}
                          className="branched-menu__reach"
                          d={reach(childIndex, child.nested)}
                          style={{
                            strokeDasharray: length(childIndex, child.nested),
                            strokeDashoffset:
                              child.value === activeValue ? 0 : length(childIndex, child.nested),
                          }}
                        />
                      ),
                    )}
                  </svg>
                  {visibleChildren.map((child) =>
                    child.group ? (
                      child.collapsible ? (
                        <button
                          key={child.value}
                          type="button"
                          className="branched-menu__group branched-menu__group--toggle"
                          aria-expanded={!collapsedGroups[child.value]}
                          data-open={!collapsedGroups[child.value] ? "" : undefined}
                          onClick={() =>
                            setCollapsedGroups((current) => ({
                              ...current,
                              [child.value]: !current[child.value],
                            }))
                          }
                        >
                          {child.label}
                          <span className="branched-menu__group-chevron" aria-hidden="true" />
                        </button>
                      ) : (
                        <div key={child.value} className="branched-menu__group">
                          {child.label}
                        </div>
                      )
                    ) : (
                      <button
                        key={child.value}
                        ref={(element) => {
                          itemRefs.current[child.value] = element;
                        }}
                        type="button"
                        className={`branched-menu__item${child.nested ? " branched-menu__item--nested" : ""}`}
                        aria-current={child.value === activeValue ? "page" : undefined}
                        data-active={child.value === activeValue ? "" : undefined}
                        disabled={child.disabled}
                        tabIndex={isOpen ? 0 : -1}
                        onClick={() => latest.current.onSelect?.(child.value, child)}
                      >
                        <span className="branched-menu__label">{child.label}</span>
                        {child.status ? (
                          <span className="branched-menu__status">{child.status}</span>
                        ) : null}
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
