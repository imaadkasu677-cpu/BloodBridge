import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { gsap } from 'gsap';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { BloodBridgeLogo } from '../BloodBridgeLogo';
import './StaggeredMenu.css';

export interface StaggeredMenuItem {
  id?: string;
  label: string;
  link: string;
  group?: string;
  icon?: ReactNode;
  badgeCount?: number;
  ariaLabel?: string;
}

export interface StaggeredMenuSocialItem {
  label: string;
  link: string;
}

export interface StaggeredMenuProps {
  position?: 'left' | 'right';
  colors?: string[];
  items: StaggeredMenuItem[];
  socialItems?: StaggeredMenuSocialItem[];
  displaySocials?: boolean;
  activeId?: string;
  displayItemNumbering?: boolean;
  menuButtonColor?: string;
  openMenuButtonColor?: string;
  accentColor?: string;
  logoUrl?: string;
  panelSubtitle?: string;
  changeMenuColorOnOpen?: boolean;
  closeOnClickAway?: boolean;
  onSelectItem?: (item: StaggeredMenuItem) => void;
  onMenuOpen?: () => void;
  onMenuClose?: () => void;
  footerSlot?: ReactNode;
  className?: string;
  toggleContent?: ReactNode;
}

export function StaggeredMenu({
  position = 'left',
  colors = ['#102B30', '#FF4F87', '#FF4F87'],
  items,
  socialItems = [],
  displaySocials = false,
  activeId,
  displayItemNumbering = true,
  menuButtonColor = '#F1F5F9',
  openMenuButtonColor = '#FF4F87',
  accentColor = '#FF4F87',
  logoUrl,
  panelSubtitle = 'Connecting Donors. Saving Lives.',
  changeMenuColorOnOpen = true,
  closeOnClickAway = true,
  onSelectItem,
  onMenuOpen,
  onMenuClose,
  footerSlot,
  className = '',
  toggleContent,
}: StaggeredMenuProps) {
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const preLayersRef = useRef<HTMLDivElement | null>(null);
  const preLayerElsRef = useRef<HTMLDivElement[]>([]);
  const plusHRef = useRef<HTMLSpanElement | null>(null);
  const plusVRef = useRef<HTMLSpanElement | null>(null);
  const iconRef = useRef<HTMLSpanElement | null>(null);
  const textInnerRef = useRef<HTMLSpanElement | null>(null);
  const [textLines, setTextLines] = useState<string[]>(['Menu', 'Close']);

  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTweenRef = useRef<gsap.core.Tween | null>(null);
  const spinTweenRef = useRef<gsap.core.Tween | null>(null);
  const textCycleAnimRef = useRef<gsap.core.Tween | null>(null);
  const colorTweenRef = useRef<gsap.core.Tween | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const busyRef = useRef(false);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panel = panelRef.current;
      const preContainer = preLayersRef.current;
      const plusH = plusHRef.current;
      const plusV = plusVRef.current;
      const icon = iconRef.current;
      const textInner = textInnerRef.current;
      if (!panel) return;

      const preLayers = preContainer
        ? Array.from(preContainer.querySelectorAll<HTMLDivElement>('.sm-prelayer'))
        : [];
      preLayerElsRef.current = preLayers;

      const offscreen = position === 'left' ? -100 : 100;
      gsap.set([panel, ...preLayers], { xPercent: offscreen, opacity: 1 });
      if (preContainer) {
        gsap.set(preContainer, { xPercent: 0, opacity: 1 });
      }
      if (plusH) gsap.set(plusH, { transformOrigin: '50% 50%', rotate: 0 });
      if (plusV) gsap.set(plusV, { transformOrigin: '50% 50%', rotate: 90 });
      if (icon) gsap.set(icon, { rotate: 0, transformOrigin: '50% 50%' });
      if (textInner) gsap.set(textInner, { yPercent: 0 });
      if (toggleBtnRef.current) gsap.set(toggleBtnRef.current, { color: menuButtonColor });
    });
    return () => ctx.revert();
  }, [menuButtonColor, position]);

  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    if (closeTweenRef.current) {
      closeTweenRef.current.kill();
      closeTweenRef.current = null;
    }

    const itemEls = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemLabel'));
    const numberEls = Array.from(
      panel.querySelectorAll<HTMLElement>('.sm-panel-list[data-numbering] .sm-panel-itemLabel'),
    );

    const offscreen = position === 'left' ? -100 : 100;
    const layerStates = layers.map((el) => ({ el, start: offscreen }));
    const panelStart = offscreen;

    if (itemEls.length) {
      gsap.set(itemEls, { yPercent: 140, rotate: 6 });
    }
    if (numberEls.length) {
      gsap.set(numberEls, { '--sm-num-opacity': 0 } as gsap.TweenVars);
    }

    const tl = gsap.timeline({ paused: true });

    layerStates.forEach((ls, i) => {
      tl.fromTo(
        ls.el,
        { xPercent: ls.start },
        { xPercent: 0, duration: 0.45, ease: 'power4.out' },
        i * 0.065,
      );
    });

    const lastTime = layerStates.length ? (layerStates.length - 1) * 0.065 : 0;
    const panelInsertTime = lastTime + (layerStates.length ? 0.07 : 0);
    const panelDuration = 0.58;
    tl.fromTo(
      panel,
      { xPercent: panelStart },
      { xPercent: 0, duration: panelDuration, ease: 'power4.out' },
      panelInsertTime,
    );

    if (itemEls.length) {
      const itemsStart = panelInsertTime + panelDuration * 0.15;
      tl.to(
        itemEls,
        {
          yPercent: 0,
          rotate: 0,
          duration: 0.8,
          ease: 'power4.out',
          stagger: { each: 0.045, from: 'start' },
        },
        itemsStart,
      );
      if (numberEls.length) {
        tl.to(
          numberEls,
          {
            duration: 0.5,
            ease: 'power2.out',
            '--sm-num-opacity': 1,
            stagger: { each: 0.04, from: 'start' },
          } as gsap.TweenVars,
          itemsStart + 0.08,
        );
      }
    }

    openTlRef.current = tl;
    return tl;
  }, [position]);

  const playOpen = useCallback(() => {
    if (busyRef.current) return;
    busyRef.current = true;
    const tl = buildOpenTimeline();
    if (tl) {
      tl.eventCallback('onComplete', () => {
        busyRef.current = false;
      });
      tl.play(0);
    } else {
      busyRef.current = false;
    }
  }, [buildOpenTimeline]);

  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;

    const panel = panelRef.current;
    const layers = preLayerElsRef.current;
    if (!panel) return;

    const all = [...layers, panel];
    closeTweenRef.current?.kill();
    const offscreen = position === 'left' ? -100 : 100;
    closeTweenRef.current = gsap.to(all, {
      xPercent: offscreen,
      duration: 0.3,
      ease: 'power3.in',
      overwrite: 'auto',
      onComplete: () => {
        const itemEls = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemLabel'));
        if (itemEls.length) {
          gsap.set(itemEls, { yPercent: 140, rotate: 6 });
        }
        const numberEls = Array.from(
          panel.querySelectorAll<HTMLElement>('.sm-panel-list[data-numbering] .sm-panel-itemLabel'),
        );
        if (numberEls.length) {
          gsap.set(numberEls, { '--sm-num-opacity': 0 } as gsap.TweenVars);
        }
        busyRef.current = false;
      },
    });
  }, [position]);

  const animateIcon = useCallback((opening: boolean) => {
    const icon = iconRef.current;
    if (!icon) return;
    spinTweenRef.current?.kill();
    if (opening) {
      spinTweenRef.current = gsap.to(icon, {
        rotate: 225,
        duration: 0.75,
        ease: 'power4.out',
        overwrite: 'auto',
      });
    } else {
      spinTweenRef.current = gsap.to(icon, {
        rotate: 0,
        duration: 0.35,
        ease: 'power3.inOut',
        overwrite: 'auto',
      });
    }
  }, []);

  const animateColor = useCallback(
    (opening: boolean) => {
      const btn = toggleBtnRef.current;
      if (!btn) return;
      colorTweenRef.current?.kill();
      if (changeMenuColorOnOpen) {
        const targetColor = opening ? openMenuButtonColor : menuButtonColor;
        colorTweenRef.current = gsap.to(btn, {
          color: targetColor,
          delay: 0.14,
          duration: 0.25,
          ease: 'power2.out',
        });
      } else {
        gsap.set(btn, { color: menuButtonColor });
      }
    },
    [openMenuButtonColor, menuButtonColor, changeMenuColorOnOpen],
  );

  const animateText = useCallback((opening: boolean) => {
    const inner = textInnerRef.current;
    if (!inner) return;
    textCycleAnimRef.current?.kill();

    const currentLabel = opening ? 'Menu' : 'Close';
    const targetLabel = opening ? 'Close' : 'Menu';
    const cycles = 3;
    const seq = [currentLabel];
    let last = currentLabel;
    for (let i = 0; i < cycles; i += 1) {
      last = last === 'Menu' ? 'Close' : 'Menu';
      seq.push(last);
    }
    if (last !== targetLabel) seq.push(targetLabel);
    seq.push(targetLabel);
    setTextLines(seq);

    gsap.set(inner, { yPercent: 0 });
    const lineCount = seq.length;
    const finalShift = ((lineCount - 1) / lineCount) * 100;
    textCycleAnimRef.current = gsap.to(inner, {
      yPercent: -finalShift,
      duration: 0.45 + lineCount * 0.06,
      ease: 'power4.out',
    });
  }, []);

  const closeMenu = useCallback(() => {
    if (openRef.current) {
      openRef.current = false;
      setOpen(false);
      onMenuClose?.();
      playClose();
      animateIcon(false);
      animateColor(false);
      animateText(false);
      window.requestAnimationFrame(() => toggleBtnRef.current?.focus());
    }
  }, [playClose, animateIcon, animateColor, animateText, onMenuClose]);

  const toggleMenu = useCallback(() => {
    const target = !openRef.current;
    openRef.current = target;
    setOpen(target);
    if (target) {
      onMenuOpen?.();
      playOpen();
    } else {
      onMenuClose?.();
      playClose();
    }
    animateIcon(target);
    animateColor(target);
    animateText(target);
  }, [playOpen, playClose, animateIcon, animateColor, animateText, onMenuOpen, onMenuClose]);

  useEffect(() => {
    if (!open) return undefined;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>('.sm-panel-item')?.focus();
    });
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter((el) => el.offsetParent !== null);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = oldOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, closeMenu]);

  useEffect(() => {
    if (!closeOnClickAway || !open) return undefined;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        panelRef.current &&
        !panelRef.current.contains(target) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(target)
      ) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeOnClickAway, open, closeMenu]);

  const prelayerColors = colors && colors.length ? colors.slice(0, 3) : ['#102B30', '#FF4F87', '#FF4F87'];
  const rootVars = { '--sm-accent': accentColor } as CSSProperties;

  const overlayContent = (
    <div
      className="staggered-menu-overlay"
      style={rootVars}
      data-position={position}
      data-open={open || undefined}
      aria-hidden={!open}
    >
      <div className="sm-backdrop" onClick={closeMenu} />

      <div ref={preLayersRef} className="sm-prelayers" aria-hidden="true">
        {prelayerColors.map((color, idx) => (
          <div key={idx} className="sm-prelayer" style={{ background: color }} />
        ))}
      </div>

      <aside
        id="staggered-menu-panel"
        ref={panelRef}
        className="staggered-menu-panel"
        aria-label="Staggered console navigation"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="sm-panel-header">
          {logoUrl ? (
            <div className="flex items-center gap-2.5">
              <img
                src={logoUrl}
                alt="BloodBridge logo"
                className="h-8 w-8 rounded-lg border border-[#FF4F87]/35 bg-[#102B30] object-contain p-0.5"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#F1F5F9]">
                  Blood<span className="text-[#FF4F87]">Bridge</span>
                </p>
                <p className="truncate text-[11px] text-[#B4C8C9]">{panelSubtitle}</p>
              </div>
            </div>
          ) : (
            <BloodBridgeLogo size="sm" tagline={panelSubtitle} />
          )}

          <button
            type="button"
            onClick={closeMenu}
            className="rounded-lg p-1.5 text-[#B4C8C9] transition-colors hover:bg-white/10 hover:text-[#F1F5F9]"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="sm-panel-inner">
          <ul
            className="sm-panel-list"
            role="list"
            data-numbering={displayItemNumbering || undefined}
          >
            {items.map((item, index) => {
              const itemKey = item.id ?? item.link;
              const isActive = itemKey === activeId;
              const isAnchorOrExternal = item.link.startsWith('#') || /^https?:\/\//i.test(item.link);
              return (
                <li key={itemKey} className="sm-panel-itemWrap">
                  {item.group && item.group !== items[index - 1]?.group && <p className="sm-panel-group">{item.group}</p>}
                  {isAnchorOrExternal ? (
                    <a
                      href={item.link}
                      target={item.link.startsWith('http') ? '_blank' : undefined}
                      rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                      onClick={() => {
                        onSelectItem?.(item);
                        closeMenu();
                      }}
                      className="sm-panel-item"
                      data-active={isActive || undefined}
                      aria-label={item.ariaLabel ?? item.label}
                      tabIndex={open ? 0 : -1}
                    >
                      <span className="sm-panel-itemLabel">{item.icon}<span>{item.label}</span></span>
                      {item.badgeCount !== undefined && (
                        <span className="sm-panel-count">{item.badgeCount}</span>
                      )}
                    </a>
                  ) : (
                    <Link
                      to={item.link}
                      onClick={() => {
                        onSelectItem?.(item);
                        closeMenu();
                      }}
                      className="sm-panel-item"
                      data-active={isActive || undefined}
                      aria-label={item.ariaLabel ?? item.label}
                      tabIndex={open ? 0 : -1}
                    >
                      <span className="sm-panel-itemLabel">{item.icon}<span>{item.label}</span></span>
                      {item.badgeCount !== undefined && (
                        <span className="sm-panel-count">{item.badgeCount}</span>
                      )}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>

          {displaySocials && socialItems.length > 0 && (
            <div className="sm-socials" aria-label="Social links">
              <h3 className="sm-socials-title">Connect</h3>
              <ul className="sm-socials-list" role="list">
                {socialItems.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm-socials-link"
                      tabIndex={open ? 0 : -1}
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {footerSlot && <div className="sm-panel-footer" onClick={(event) => {
            if ((event.target as HTMLElement).closest('button')) closeMenu();
          }}>{footerSlot}</div>}
        </div>
      </aside>
    </div>
  );

  return (
    <div
      className={`staggered-menu-root ${className}`.trim()}
      style={rootVars}
      data-position={position}
      data-open={open || undefined}
    >
      <button
        ref={toggleBtnRef}
        type="button"
        className="sm-toggle"
        aria-label={open ? 'Close staggered navigation menu' : 'Open staggered navigation menu'}
        aria-expanded={open}
        aria-controls="staggered-menu-panel"
        onClick={toggleMenu}
      >
        {toggleContent ? <span className="sm-toggle-custom" aria-hidden="true">{toggleContent}</span> : <span className="sm-toggle-textWrap" aria-hidden="true">
          <span ref={textInnerRef} className="sm-toggle-textInner">
            {textLines.map((line, i) => (
              <span key={`${line}-${i}`} className="sm-toggle-line">
                {line}
              </span>
            ))}
          </span>
        </span>}
        {!toggleContent && <span ref={iconRef} className="sm-icon" aria-hidden="true">
          <span ref={plusHRef} className="sm-icon-line" />
          <span ref={plusVRef} className="sm-icon-line" />
        </span>}
      </button>

      {typeof document !== 'undefined' ? createPortal(overlayContent, document.body) : overlayContent}
    </div>
  );
}

export default StaggeredMenu;
